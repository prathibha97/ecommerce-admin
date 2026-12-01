const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
// Keep the public storefront's existing API and homepage URLs working.
const storeId = '86f09502-1487-4f40-820e-afecb8f04dc7';
const billboardId = '7c885463-8c1e-4ab2-85a1-211258f97b7e';
const id = (n) => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const photo = (name) => `https://images.unsplash.com/${name}?auto=format&fit=crop&w=1400&q=85`;

async function main() {
  const userId = process.env.SEED_OWNER_USER_ID;
  if (!userId?.startsWith('user_')) {
    throw new Error('Set SEED_OWNER_USER_ID to the existing store owner’s Clerk user ID.');
  }

  // All-or-nothing and repeatable: existing records are never deleted or reset.
  // Empty updates preserve edits made through the admin after the first seed.
  await prisma.$transaction(async (tx) => {
    const existing = await tx.store.findUnique({ where: { id: storeId } });
    if (existing && existing.userId !== userId) {
      throw new Error('The demo store already belongs to another user. No data was changed.');
    }
    await tx.store.upsert({
      where: { id: storeId }, update: {},
      create: { id: storeId, name: 'Everyday Goods', slug: 'everyday-goods', userId },
    });
    await tx.billboard.upsert({
      where: { id: billboardId }, update: {},
      create: {
        id: billboardId, storeId, label: 'Made for the everyday.',
        imageUrl: photo('photo-1441986300917-64674bd600d8'),
      },
    });
    for (const [n, name] of [[1, 'Apparel'], [2, 'Footwear']]) {
      await tx.category.upsert({ where: { id: id(n) }, update: {}, create: { id: id(n), name, storeId, billboardId } });
    }
    for (const [n, name, value] of [[3, 'Small', 'S'], [4, 'Medium', 'M'], [5, 'Large', 'L'], [6, 'EU 42', '42']]) {
      await tx.size.upsert({ where: { id: id(n) }, update: {}, create: { id: id(n), name, value, storeId } });
    }
    for (const [n, name, value] of [[7, 'Chalk', '#F4F1E8'], [8, 'Indigo', '#243B53'], [9, 'Black', '#202020']]) {
      await tx.color.upsert({ where: { id: id(n) }, update: {}, create: { id: id(n), name, value, storeId } });
    }
    const products = [
      { n: 10, name: 'Everyday Cotton Tee', price: '29.00', category: 1, size: 4, color: 7, image: 'photo-1521572163474-6864f9cf17ab' },
      { n: 11, name: 'Straight Fit Denim', price: '79.00', category: 1, size: 5, color: 8, image: 'photo-1542272604-787c3835535d' },
      { n: 12, name: 'Everyday Sneakers', price: '95.00', category: 2, size: 6, color: 9, image: 'photo-1549298916-b41d501d3772' },
      { n: 13, name: 'Leather Jacket', price: '189.00', category: 1, size: 4, color: 9, image: 'photo-1551028719-00167b16eac5' },
    ];
    for (const p of products) {
      await tx.product.upsert({
        where: { id: id(p.n) }, update: {},
        create: {
          id: id(p.n), storeId, name: p.name, price: p.price,
          categoryId: id(p.category), sizeId: id(p.size), colorId: id(p.color),
          isFeatured: true, isArchived: false,
          images: { create: { id: id(p.n + 100), url: photo(p.image) } },
        },
      });
    }
  }, { maxWait: 10000, timeout: 60000 });
  console.log('Demo store ready: 2 categories, 4 sizes, 3 colors, and 4 featured products.');
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
