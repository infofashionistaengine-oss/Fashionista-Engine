# Technical Requirements Document (TRD)

**Version:** 1.1 (draft) | **Date:** 27 December 2026 | See also: `prd.md`

## 1. Architecture

```
Browser → Next.js (frontend) → Express REST API (backend) → PostgreSQL
                                        ├→ Redis (OTP, sessions, rate limits)
                                        ├→ Brevo (email)
                                        ├→ Cloudinary (product and review images)
                                        ├→ Cloudflare Turnstile (bot check)
                                        ├→ Razorpay (payments)
                                        └→ Shiprocket (shipping, P1)
```

Production domains: `yoursite.com` (frontend) and `api.yoursite.com` (backend, behind the Cloudflare proxy; see section 7.4). The browser calls `yoursite.com/api/v1`, and Next.js passes it on to the backend, so the session cookie also works when the two are on different domains. Count the frontend's host in `TRUST_PROXY`, and check before launch that rate limits see the customer's own address.

## 2. Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js (App Router), Tailwind CSS, TypeScript |
| Backend | Node.js (current LTS), Express, ES modules |
| Database | PostgreSQL (Neon or Supabase) |
| ORM | Prisma 6 |
| Cache | Redis (Upstash) |
| Validation | Zod |
| Email / Images | Brevo / Cloudinary |
| Payments | Razorpay |
| Bot protection | Cloudflare Turnstile and WAF |
| Monitoring | Sentry |
| Hosting | Vercel (frontend), Render or Railway (backend) |

## 3. Data model

Money is stored as integers in **paise**.

| Table | Main fields |
|---|---|
| User | id, email (unique), name, role (`CUSTOMER`/`ADMIN`) |
| Address | id, userId, name, phone, line1, city, state, pincode |
| Category | id, name, slug |
| Product | id, categoryId, title, slug, description, isActive, ratingAverage, ratingCount |
| Variant | id, productId, sku, size, color, price, stock |
| ProductImage | id, productId, url, publicId |
| CartItem | id, userId, variantId, quantity |
| Order | id, userId, status, paymentMethod, subtotal, discount, shipping, total, addressSnapshot, expiresAt, deliveredAt |
| OrderItem | id, orderId, variantId, titleSnapshot, price, quantity |
| Payment | id, orderId, gatewayOrderId, gatewayPaymentId, status |
| WebhookEvent | eventId (unique), processedAt |
| Coupon | code, type, value, minOrder, usageLimit, expiresAt |
| ReturnRequest | id, orderId, reason, status |
| WishlistItem | id, userId, productId, createdAt; unique (userId, productId) |
| Review | id, userId, productId, orderItemId, rating, text, hiddenAt, hiddenBy, createdAt, updatedAt; unique (userId, productId) |
| ReviewPhoto | id, reviewId, url, publicId |

Guest carts live in browser storage and are merged into `CartItem` on sign-in.

## 4. API (prefix `/api/v1`)

| Method and path | Access | Purpose |
|---|---|---|
| `POST /auth/otp/request` | Public | Send code |
| `POST /auth/otp/verify` | Public | Verify, create session |
| `POST /auth/admin/login` | Public | Admin sign-in with email and password, create session |
| `POST /auth/logout` | User | End session |
| `GET /auth/me` | User | Current user |
| `GET /products`, `GET /products/:slug` | Public | Catalogue |
| `GET/POST /cart`, `PATCH/DELETE /cart/:id` | User | Cart |
| `GET/POST /addresses` | User | Addresses |
| `POST /orders` | User | Create order |
| `GET /orders`, `GET /orders/:id` | User (own) | Order history |
| `POST /orders/:id/cancel`, `/return` | User (own) | Cancel or return |
| `POST /payments/verify` | User | Verify checkout signature |
| `POST /payments/webhook` | Razorpay signature | Payment events |
| `GET /wishlist` | User | Saved products |
| `PUT /wishlist/:productId`, `DELETE /wishlist/:productId` | User | Add or remove; repeating the call is safe |
| `GET /products/:slug/reviews` | Public | Visible reviews, in pages |
| `GET /products/:slug/reviews/mine` | User | Own review, and whether the user may write one |
| `POST /products/:slug/reviews` | User (verified buyer) | Create review |
| `POST /products/:slug/reviews/photo-signature` | User (verified buyer) | Signature for a photo upload |
| `PATCH /reviews/:id` | User (own) | Edit review |
| `/admin/products`, `/admin/orders`, `/admin/coupons` | Admin | Management |
| `GET /admin/reviews`, `PATCH /admin/reviews/:id` | Admin | List reviews; hide or show one |

Error format: `{ "error": { "code": "OTP_INVALID", "message": "..." } }`

## 5. Authentication
- OTP: 6 digits from `crypto.randomInt`, stored in Redis as an HMAC-SHA256 hash, TTL 5 minutes, deleted after use, 5 attempts maximum
- Same response whether or not the email already has an account
- Session: random ID in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie; session data in Redis, TTL 7 days
- State-changing requests: check the `Origin` header
- Admin: signs in at `/admin` with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the API server's settings (at least 12 characters, compared in constant time, one answer for a wrong email or password), or with an emailed code. Other admins are set directly in the database. No public API can create an admin or change a role

## 6. Rate limits (starting values)

| Endpoint | Limit |
|---|---|
| OTP request | 1 per minute and 5 per hour per email; 20 per hour per IP |
| OTP verify | 5 attempts per code; 20 per 15 minutes per IP |
| Admin sign-in | 10 per 15 minutes per IP |
| Coupon apply | 10 per 10 minutes per user |
| Order create | 10 per 10 minutes per user |
| Review create or edit | 10 per hour per user |
| Review photo signature | 20 per hour per user |
| General API | 100 per minute per IP |

Counters are kept in Redis. Exceeding a limit returns `429`. Configure Express `trust proxy` correctly for the host.

## 7. Bot protection

### 7.1 Turnstile on `POST /auth/otp/request`
- The page sends the Turnstile token with the email address. The backend checks it with Cloudflare (`siteverify`), including the hostname and action, before it creates a code
- If the token is missing, wrong, expired or already used, or Cloudflare does not answer: no code is created, **no email is sent**, and the API returns `BOT_CHECK_FAILED`
- A token is valid for 5 minutes and for one use. Cloudflare can be slow to notice reuse, so used tokens are also remembered in Redis for 5 minutes
- The rate limits in section 6 still apply
- Cloudflare's public test keys, or no keys at all, are allowed only until the shop is live (`SHOP_LIVE`, section 12)

### 7.2 Daily cap on OTP emails
- One counter in Redis for the whole site. The cap, `OTP_DAILY_LIMIT`, stays below the Brevo daily limit and leaves room for order emails
- Starting value on Brevo's free plan (300 emails a day): 200. Set it again when the plan changes
- An alert goes to Sentry and to `ALERT_EMAIL` at 80% and at 100% of the cap, once each per day
- When the cap is reached, no more codes are sent that day and the API returns `OTP_UNAVAILABLE`. Customers who are already signed in are not affected

### 7.3 Cash on delivery
- Signed-in users only
- An undelivered COD order is one with status `CONFIRMED`, `PACKED` or `SHIPPED`
- Maximum undelivered COD orders per customer: **to be decided**. At the limit the API returns `COD_LIMIT_REACHED`, and online payment still works
- The count is checked inside the order transaction with the user's row locked, so two orders sent together cannot both pass
- Turning COD off after refused deliveries: **to be decided**. If wanted, it needs a new order status for a refused delivery

### 7.4 Cloudflare WAF
- `api.yoursite.com` goes through the Cloudflare proxy with WAF rules on. The API refuses requests that did not come through Cloudflare, except the hosting service's own health check
- `POST /payments/webhook` is never challenged or blocked: a skip rule covers it, and the Razorpay signature protects it
- Bot Fight Mode (Cloudflare's free plan) stays off, because skip rules do not work on it and it could challenge the webhook. Super Bot Fight Mode (paid plans) does support skip rules
- Other API rules block instead of showing a challenge, because a background request from the page cannot complete one
- `trust proxy` must count Cloudflare as well as the host, so rate limits see the customer's own IP

## 8. Orders and payments
1. Server recalculates totals from the database
2. In one transaction: for COD, check the limit on undelivered orders (section 7.3); reduce stock only where `stock >= quantity`; then create the order
3. For online payment, create a Razorpay order and open hosted checkout
4. Verify the signature on the server
5. Webhook (raw body, verified signature) is the final record; ignore repeated event IDs
6. A scheduled job cancels unpaid orders after 15 minutes and restores stock
7. Payment arriving after cancellation is flagged for refund
8. `deliveredAt` is set when an order becomes `DELIVERED`, and stays set if the order is returned later

## 9. Wishlist and reviews

**Wishlist**
- The unique index allows one entry per user per product, even if the button is pressed twice quickly
- The list shows the current price and stock from the database, and leaves out inactive products
- The heart state is loaded separately from the product data, so product lists can still be cached

**Reviews**
1. The server checks that the user has an order with `deliveredAt` set that contains any variant of the product. If not: `REVIEW_NOT_ALLOWED`. A second review for the same product: `REVIEW_EXISTS`
2. Rating is a whole number from 1 to 5, also enforced in the database. Text is 1 to 1,000 characters and is shown as plain text
3. Up to 3 photos per review, JPG, PNG or WebP, 5 MB each (starting values)
4. The server signs each photo upload into a folder for that user. On save it accepts only photos from that folder and checks their type and size. Photos removed from a review are deleted from Cloudinary
5. Only the author can edit a review. The admin endpoint accepts only hide or show, and records who did it and when. Editing a hidden review does not make it visible again
6. `ratingAverage` and `ratingCount` are recalculated from visible reviews in the same transaction as every create, edit, hide and show
7. Public responses show the reviewer's name, or "Verified buyer" if there is none, and never the email or user ID

## 10. Security
- Helmet, CORS limited to the frontend origin with credentials
- Zod validation on every input; Prisma parameterised queries
- Ownership check on every order, address, wishlist and review request
- Signed Cloudinary uploads only: admins for product images, verified buyers for review photos; limit file type and size
- Secrets only in environment variables
- No OTPs, cookies or keys in logs

## 11. Testing
- Unit: price and coupon calculation, OTP logic, average rating
- Integration: auth, order creation, webhook (including duplicates)
- Bot protection: no email when Turnstile fails or does not answer; the daily cap stops emails and sends its alert; COD limit
- Wishlist: adding twice, removing, another user's list
- Reviews: product not bought, order not delivered, second review, editing someone else's review, hidden review left out of the average
- Concurrency: two buyers for the last item; two COD orders at the limit; the same review sent twice
- Manual: full purchase in Razorpay test mode on a phone

## 12. Deployment
Environments: development, staging, production, each with its own database and keys. Until launch the API also runs without the Redis, Brevo, Turnstile and Sentry keys, with stand-ins; `SHOP_LIVE=1` makes them all required and must be set before customers come. Run `prisma migrate deploy` on release. Verify the sending domain in Brevo (SPF/DKIM). Check the Brevo daily email quota against expected traffic, and set `OTP_DAILY_LIMIT` below it (section 7.2). Set up the Cloudflare WAF rules (section 7.4) and send a Razorpay test webhook through them.