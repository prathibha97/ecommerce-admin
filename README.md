# Ecommerce admin

A Next.js commerce dashboard and storefront API with Clerk authentication,
Prisma, PostgreSQL on Neon, Cloudinary image uploads, and Stripe checkout.

## Local setup

Use Node.js 24, run `npm ci`, and copy `.env.example` to `.env`.
Configure Clerk, Cloudinary, Stripe, and the storefront URL in that file.

Use a Neon pooled connection for `DATABASE_URL` (with `pgbouncer=true` for
this Prisma 5.1 client) and the same database's direct connection for
`DATABASE_URL_DIRECT`. Never commit either URL.

```sh
npm run db:deploy
npm run dev
```

## Fresh demo data

Set `SEED_OWNER_USER_ID` to your existing Clerk user ID, then run:

```sh
npm run db:seed
```

The seed creates the Everyday Goods demo store, a billboard, two categories,
four sizes, three colors, and four featured products in one transaction.
It does not create fake payments or orders. Re-running it preserves existing
records and edits; it does not reset or delete data. It refuses to seed the
fixed demo store under a different owner.

The store ID `86f09502-1487-4f40-820e-afecb8f04dc7` and billboard ID
`7c885463-8c1e-4ab2-85a1-211258f97b7e` preserve the existing storefront API
URL and homepage configuration. Demo photography is hosted on Unsplash.

## Deployment

Configure both PostgreSQL URLs in Vercel before deploying this version.
`postinstall` generates the PostgreSQL Prisma client. Apply committed
migrations with `npm run db:deploy` before promotion; seeding is an explicit
one-time step, never part of the build. The storefront's `NEXT_PUBLIC_API_URL`
must point to this admin's `/api/<storeId>` endpoint.

This PostgreSQL migration starts a fresh database. It does not recover data
from the former PlanetScale database.

## Storefront URLs

Every store has a unique, stable slug generated when it is created. Its Settings
page shows the shareable `/stores/<slug>` URL. Renaming a store keeps its link.
The storefront discovers stores through `/api/storefronts` and resolves their
public metadata through `/api/storefronts/<slug>`; neither endpoint exposes the
owner ID. The first billboard by creation date is used on the store homepage.
New stores work immediately, including empty stores.

Product, category, billboard and checkout requests are scoped to the store ID.
Checkout rejects products from another store and returns customers to the
originating store’s cart. Run `npm test` for slug generation checks.
