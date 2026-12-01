import prisma from '@/lib/prisma';
import { stripe } from '@/lib/stripe';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';

const corsHeaders = {
  'Access-control-Allow-Origin': '*',
  'Access-control-Allow-Methods': 'POST, GET, PUT, DELETE, OPTIONS',
  'Access-control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(
  req: Request,
  { params }: { params: { storeId: string } }
) {
  const { productIds, storeSlug } = await req.json();

  if (!Array.isArray(productIds) || productIds.length === 0 || productIds.length > 100 || productIds.some(id => typeof id !== 'string') || new Set(productIds).size !== productIds.length) {
    return NextResponse.json({ error: 'Provide unique product IDs' }, { status: 400, headers: corsHeaders });
  }

  const store = await prisma.store.findUnique({ where: { id: params.storeId } });
  if (!store || (storeSlug !== undefined && storeSlug !== store.slug)) {
    return NextResponse.json({ error: 'Store not found' }, { status: 404, headers: corsHeaders });
  }
  const products = await prisma.product.findMany({
    where: {
      storeId: params.storeId, isArchived: false,
      id: {
        in: productIds,
      },
    },
  });

  if (products.length !== productIds.length) {
    return NextResponse.json({ error: 'Some products are unavailable in this store' }, { status: 400, headers: corsHeaders });
  }
  const returnPath = storeSlug ? `/stores/${encodeURIComponent(store.slug)}/cart` : '/cart';
  const storefront = new URL(process.env.FRONTEND_STORE_URL!);
  const successUrl = new URL(returnPath, storefront); successUrl.search = 'success=1';
  const cancelUrl = new URL(returnPath, storefront); cancelUrl.search = 'canceled=1';

  const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

  products.forEach((product) => {
    line_items.push({
      quantity: 1,
      price_data: {
        currency: 'USD',
        product_data: {
          name: product.name,
        },
        unit_amount: Math.round(product.price.toNumber() * 100),
      },
    });
  });

  const order = await prisma.order.create({
    data: {
      storeId: params.storeId,
      isPaid: false,
      orderItems: {
        create: productIds.map((productId: string) => ({
          product: {
            connect: {
              id: productId,
            },
          },
        })),
      },
    },
  });

  const session = await stripe.checkout.sessions.create({
    line_items,
    mode: 'payment',
    billing_address_collection: 'required',
    phone_number_collection: {
      enabled: true,
    },
    success_url: successUrl.toString(),
    cancel_url: cancelUrl.toString(),
    metadata: {
      orderId: order.id,
    },
  });

  return NextResponse.json(
    { url: session.url },
    {
      headers: corsHeaders,
    }
  );
}
