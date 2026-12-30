# E-commerce Store

A single-seller online store with email OTP sign-in, online and COD payments, a wishlist, verified buyer reviews, and an admin panel.

> Status: phase 1 of 9 (backend setup) is done. The home page uses sample data and is not connected to the API yet.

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
│   │   ├── modules/           # one folder per feature (health now; auth, product, cart, order, payment, wishlist, review later)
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
```

The values in `backend/.env.example` work as they are for phase 1 on your own computer.

## Environment variables

The full lists are in [backend/.env.example](backend/.env.example) and [frontend/.env.example](frontend/.env.example). Copy them to `backend/.env` and `frontend/.env.local`, and fill in the real values yourself.

The API checks its variables when it starts, and stops with a list of any that are missing or wrong.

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

Frontend: http://localhost:3000 | API health check: http://localhost:5000/api/v1/health

| Command (in `backend/`) | What it does |
|---|---|
| `npm test` | Runs the tests on a separate database, `fashionista_test` |
| `npm run db:up` / `npm run db:down` | Starts or stops PostgreSQL and Redis; the data is kept |
| `npm run db:migrate` | Applies schema changes in development |
| `npm run db:deploy` | Applies migrations in staging and production |
| `npm run db:studio` | Opens the database in the browser |

## Build order
1. Backend setup (done)
2. Auth: email OTP, sessions, Turnstile, daily OTP cap, rate limits
3. Products, categories, admin product management, image upload
4. Home page on real data, product list and product page
5. Cart and addresses
6. Orders, COD with limits, Razorpay, webhook
7. Order history, returns, coupons, admin orders
8. Wishlist, reviews and ratings, admin review moderation
9. Security review, Cloudflare WAF, tests, deployment notes

## License
Not decided.