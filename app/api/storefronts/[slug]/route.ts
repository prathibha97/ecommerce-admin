import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(_: Request, { params }: { params: { slug: string } }) {
  const store = await prisma.store.findFirst({
    where: { OR: [{ slug: params.slug }, { id: params.slug }] },
    select: {
      id: true, name: true, slug: true,
      billboard: {
        select: { id: true, label: true, imageUrl: true },
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], take: 1,
      },
    },
  });
  if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 404 });
  return NextResponse.json({ ...store, billboard: store.billboard[0] || null });
}
