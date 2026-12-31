# E-commerce Store

A single-seller online store with email OTP sign-in, online and COD payments, a wishlist, verified buyer reviews, and an admin panel.

> Status: phases 1 and 2 of 9 (backend setup, sign-in) are done. Customers sign in at `/account`. Every page of the shop, the customer panel and the admin panel is designed and clickable, but apart from sign-in they run on sample data. See [What is real and what is a preview](#what-is-real-and-what-is-a-preview).

## Documents
- [Product requirements](prd.md)
- [Technical requirements](trd.md)

## Tech stack
Next.js, Tailwind CSS, Node.js, Express, PostgreSQL, Prisma, Redis, Brevo, Cloudinary, Razorpay

## Structure

```
├── frontend/                  # Next.js app (TypeScript, Tailwind CSS 4)
├── backend/                   # Express API (JavaScript, ES modules)
│   ├── docker-compose.yml     # local PostgreSQL and Redis
│   ├── prisma/                # database schema and migrations
│   ├── src/
│   │   ├── config/            # env validation, database and Redis connections
│   │   ├── modules/           # one folder per feature (health and auth now; product, cart, order, payment, wishlist, review later)
│   │   ├── middlewares/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
├── prd.md
├── trd.md
└── readme.md
```

## Prerequisites
- Node.js 22.18 or newer, and npm
- Git
- Docker Desktop, for the local database and Redis
- Accounts, each from the phase that needs it: Brevo and Cloudflare Turnstile (2), Cloudinary (3), Razorpay test mode (6), Neon or Supabase, Upstash, and the domain on Cloudflare (9, for staging and production)

## First-time setup

Start Docker Desktop, then run from the project root:

```bash
cd backend
npm install
cp .env.example .env
npm run db:up
npm run db:migrate
```

```bash
cd frontend
npm install
cp .env.example .env.local
```

Then fill in these four in `backend/.env`; the other values work as they are on your own computer:

- `OTP_SECRET`: a random text. The file shows a command that makes one.
- `BREVO_API_KEY`: from Brevo, under SMTP & API
- `MAIL_FROM`: an address that is verified as a sender in Brevo
- `ALERT_EMAIL`: your own address, for the daily limit alerts

## Environment variables

The full lists are in [backend/.env.example](backend/.env.example) and [frontend/.env.example](frontend/.env.example). Copy them to `backend/.env` and `frontend/.env.local`, and fill in the real values yourself.

The API checks its variables when it starts, and stops with a list of any that are missing or wrong.

In production it also refuses to start with a Cloudflare test key, without `SENTRY_DSN`, without https in `CLIENT_URL`, or with `TRUST_PROXY` at 0.

Never commit `.env` files. Values starting with `NEXT_PUBLIC_` are visible in the browser, so put no secrets in them.

## Run locally

```bash
# terminal 1
cd backend
npm run db:up
npm run dev

# terminal 2
cd frontend
npm run dev
```

Frontend: http://localhost:3000 | Sign-in: http://localhost:3000/account | API health check: http://localhost:5000/api/v1/health

| Command (in `backend/`) | What it does |
|---|---|
| `npm test` | Runs the tests on a separate database, `fashionista_test`. They never send email or contact Cloudflare |
| `npm run db:up` / `npm run db:down` | Starts or stops PostgreSQL and Redis; the data is kept |
| `npm run db:migrate` | Applies schema changes in development |
| `npm run db:deploy` | Applies migrations in staging and production |
| `npm run db:studio` | Opens the database in the browser |

## What is real and what is a preview

Only sign-in uses the API. Products, bag, orders, returns, reviews, coupons, stock and enquiries live in the visitor's own browser (localStorage) and start from the samples in `frontend/src/data/`. No money is taken, no order email is sent, and nobody else sees the changes. All of it goes through `frontend/src/lib/shop.ts`: as phases 3 to 8 are built, each function there is replaced by an API call.

| Pages | Address |
|---|---|
| Shop | `/`, `/shop`, `/collections`, `/tee/<id>`, `/customize`, `/bag`, `/checkout`, `/wishlist`, `/track-order` |
| Customer panel | `/account` (sign-in), then `/account/overview`, `orders`, `returns`, `addresses`, `wishlist`, `reviews`, `profile` |
| Admin panel | `/admin`, then `orders`, `returns`, `products`, `stock`, `collections`, `customers`, `reviews`, `enquiries`, `coupons`, `reports` |
| Brand and help | `/brand`, `/lookbook`, `/campaign`, `/journal`, `/corporate`, `/faq`, `/shipping`, `/returns`, `/size-guide`, `/contact`, `/privacy-policy`, `/terms` |

With `npm run dev` both panels open without signing in. In a production build they need a signed-in customer or admin, unless `NEXT_PUBLIC_PREVIEW=1`. That check only hides pages: the API has to check the role itself on every admin route.

Before launch, replace everything marked PLACEHOLDER or SAMPLE in `frontend/src/data/` (contact details, social links, delivery and return rules, size chart) and have the policy pages checked by a qualified person. Photo sources are in [frontend/PHOTO-CREDITS.md](frontend/PHOTO-CREDITS.md).

## Admin access
Admins sign in at `/account` like everyone else. To make someone an admin, let them sign in once, then run `npm run db:studio` and change `role` to `ADMIN` in the `User` table. It counts from their next request.

## Build order
1. Backend setup (done)
2. Auth: email OTP, sessions, Turnstile, daily OTP cap, rate limits (done)
3. Products, categories, admin product management, image upload
4. Home page on real data, product list and product page
5. Cart and addresses
6. Orders, COD with limits, Razorpay, webhook
7. Order history, returns, coupons, admin orders
8. Wishlist, reviews and ratings, admin review moderation
9. Security review, Cloudflare WAF, tests, deployment notes

## License
Not decided.