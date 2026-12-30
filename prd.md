# Product Requirements Document (PRD)

**Project:** E-commerce website (name TBD)
**Version:** 1.1 (draft)
**Date:** 27 December 2026

## 1. Overview

A single-seller online store where customers browse products, pay online or by cash on delivery, and track orders. The store team manages products, stock and orders from an admin panel.

### Assumptions (confirm before development)
- One seller, not a multi-vendor marketplace
- Sells physical products within India, prices in INR
- Responsive website only; no mobile app in v1
- Product category is not yet decided

## 2. Goals
- A customer can go from product page to paid order in a few steps, on a phone
- The team can run daily operations without a developer
- No overselling and no order marked paid without verified payment

## 3. Users

| Role | Can do |
|---|---|
| Guest | Browse, search, add to cart, check out with an email OTP |
| Customer | All of the above, plus order history, addresses, returns, wishlist, and reviews of products they received |
| Admin | Manage products, stock, orders, coupons, returns, reviews, reports |

## 4. Scope

Priority: **P0** needed for launch, **P1** soon after, **P2** later.

### 4.1 Customer features

| ID | Feature | Priority |
|---|---|---|
| C1 | Sign in with email OTP (no phone OTP) | P0 |
| C2 | Home page with categories, best sellers, offers | P0 |
| C3 | Product list with search, filters, sorting | P0 |
| C4 | Product page: images, variants, price, stock | P0 |
| C5 | Cart (kept for guests, merged on sign-in) | P0 |
| C6 | Checkout with address and pincode | P0 |
| C7 | Online payment (UPI, cards, net banking) and COD | P0 |
| C8 | Order history, status tracking, email updates | P0 |
| C9 | Cancel before shipping; request a return | P0 |
| C10 | Coupons | P1 |
| C11 | Google sign-in | P1 |
| C12 | Reviews and ratings from verified buyers (see 4.4) | P0 |
| C13 | Wishlist for signed-in users (see 4.3) | P0 |
| C14 | Recommendations, loyalty points, referrals | P2 |
| C15 | Back-in-stock alerts | P2 |

### 4.2 Admin features

| ID | Feature | Priority |
|---|---|---|
| A1 | Create and edit products, variants, images, categories | P0 |
| A2 | Stock management | P0 |
| A3 | View orders and update status | P0 |
| A4 | Returns and refunds | P0 |
| A5 | GST invoice (if the business is GST registered) | P0 |
| A6 | Courier integration (Shiprocket) | P1 |
| A7 | Coupon management | P1 |
| A8 | Sales and stock reports | P1 |
| A9 | Hide abusive reviews, and show them again | P0 |

### 4.3 Wishlist (C13)
- Signed-in users can add and remove products
- A wishlist page shows the saved products with their current price and stock
- A heart button on product cards and on the product page; it is filled when the product is saved
- One entry per user per product

### 4.4 Reviews and ratings (C12, A9)
- Only verified buyers can review: they bought the product and that order was `DELIVERED`
- A review has a rating from 1 to 5, text, and optional photos
- One review per user per product; only its author can edit it
- A review appears as soon as it is submitted; there is no approval step
- Product cards and the product page show the average rating and the number of reviews. Hidden reviews do not count, and a product with no reviews shows no rating
- Admins can hide an abusive review and show it again, but cannot edit it
- A reviewer's email address is never shown

## 5. Key flows

**Sign in:** enter email → receive 6-digit code → enter code → signed in.

**Purchase:** product → cart → sign in → address → payment → confirmation page and email.

**Review:** order delivered → open the product → rating, text and photos → review appears on the product page.

**Order status:** `PENDING_PAYMENT → CONFIRMED → PACKED → SHIPPED → DELIVERED`
Other states: `CANCELLED`, `RETURN_REQUESTED`, `RETURNED`, `REFUNDED`.
COD orders start at `CONFIRMED`.

## 6. Business rules
- Final price, discount and shipping are calculated on the server
- Unpaid online orders expire after 15 minutes and release stock
- OTP expires in 5 minutes, maximum 5 wrong attempts
- COD limit, return window and shipping charges: **to be decided**
- COD is only for signed-in customers, with a limit on how many undelivered COD orders one customer can have: **to be decided**
- Sign-in emails have a daily cap for the whole site, so bots cannot use up the email quota

## 7. Non-functional requirements
- Mobile first; main pages load in under 3 seconds on 4G
- Product pages are indexable by search engines
- HTTPS everywhere; card data is never stored on our servers
- Daily database backup

## 8. Legal pages
Privacy Policy, Terms, Shipping Policy, Refund and Return Policy, Contact, and grievance officer details. Have these checked by a qualified person before launch.

## 9. Success metrics
Conversion rate, cart abandonment rate, payment success rate, average order value, return rate.

## 10. Open questions
1. What products will be sold, and do they need size or colour variants?
2. Brand name and domain?
3. Is the business GST registered?
4. Return window, COD limit and shipping charges?
5. How many undelivered COD orders can one customer have at a time?
6. Should COD be turned off for a customer after refused deliveries, and after how many?
7. When a guest presses the heart button, should the site ask them to sign in, or keep it in the browser and add it to their wishlist on sign-in? (On the current home page the heart works without signing in.)
8. Which Brevo plan will be used? The daily cap on sign-in emails depends on it.