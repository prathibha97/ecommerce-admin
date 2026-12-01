ALTER TABLE "Store" ADD COLUMN "slug" TEXT;

-- Existing stores receive readable URLs once; renaming a store keeps its URL.
DO $$
DECLARE store RECORD; base TEXT; candidate TEXT; suffix INTEGER;
BEGIN
  FOR store IN SELECT id, name FROM "Store" ORDER BY "createdAt", id LOOP
    base := trim(both '-' from regexp_replace(lower(replace(store.name, '&', 'and')), '[^a-z0-9]+', '-', 'g'));
    base := left(coalesce(nullif(base, ''), 'store'), 80);
    candidate := base; suffix := 0;
    WHILE EXISTS (SELECT 1 FROM "Store" WHERE slug = candidate) LOOP
      suffix := suffix + 1;
      candidate := base || '-' || store.id || '-' || suffix;
    END LOOP;
    UPDATE "Store" SET slug = candidate WHERE id = store.id;
  END LOOP;
END $$;

ALTER TABLE "Store" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX "Store_slug_key" ON "Store"("slug");
