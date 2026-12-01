# Ecommerce Admin & Storefront API

A multi-store commerce dashboard and API built with Next.js, TypeScript, Clerk,
Prisma and PostgreSQL on Neon. Manage store catalogs and supply the companion
storefront from one backend, with Cloudinary image uploads and Stripe checkout.

[Live admin](https://ecommerce-admin-pink-gamma.vercel.app) ·
[Storefront repository](https://github.com/prathibha97/ecommerce-store) ·
[Live storefront](https://ecommerce-store-three-plum.vercel.app)

## Highlights

- Clerk authentication and management of multiple stores.
- Catalog management for products, categories, billboards, sizes and colors.
- Unique store slugs and shareable storefront links in Settings.
- Public APIs for store discovery and store-scoped catalog access.
- Stripe checkout with product ownership validation and store-specific return URLs.
- PostgreSQL migrations and an explicit, repeatable demo seed.

## Stack

Next.js 13 App Router, React 18, TypeScript, Tailwind CSS, Radix UI, Clerk,
Prisma 5, PostgreSQL on Neon, Cloudinary, Stripe, React Hook Form, Zod,
TanStack Table and Recharts.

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
