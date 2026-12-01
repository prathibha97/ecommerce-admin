import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { storeSlug } from '@/lib/store-slug';
import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { userId } = auth();

    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const body = await req.json();
    const { name } = body;

    if (typeof name !== 'string' || !name.trim() || name.length > 120) {
      return new NextResponse('Name is required', { status: 400 });
    }

    const id = randomUUID();
    const data = { id, name: name.trim(), userId, slug: storeSlug(name) };
    let store;
    try {
      store = await prisma.store.create({ data });
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') throw error;
      store = await prisma.store.create({ data: { ...data, slug: `${data.slug}-${id}` } });
    }

    return NextResponse.json(store);
  } catch (error: any) {
    console.log('[STORES_POST]', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}
