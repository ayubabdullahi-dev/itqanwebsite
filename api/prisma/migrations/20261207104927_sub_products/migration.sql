-- CreateTable
CREATE TABLE "sub_products" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "status" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "icon" VARCHAR(40) NOT NULL,
    "summary" VARCHAR(160) NOT NULL,
    "description" VARCHAR(1000) NOT NULL,
    "features" JSONB NOT NULL DEFAULT '[]',
    "faqs" JSONB NOT NULL DEFAULT '[]',
    "coverMediaId" TEXT,
    "seoTitle" VARCHAR(70) NOT NULL DEFAULT '',
    "seoDescription" VARCHAR(170) NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedById" TEXT,

    CONSTRAINT "sub_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sub_product_images" (
    "id" TEXT NOT NULL,
    "subProductId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "caption" VARCHAR(200) NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "sub_product_images_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "sub_products_productId_status_sortOrder_idx" ON "sub_products"("productId", "status", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "sub_products_productId_slug_key" ON "sub_products"("productId", "slug");

-- CreateIndex
CREATE INDEX "sub_product_images_mediaId_idx" ON "sub_product_images"("mediaId");

-- CreateIndex
CREATE UNIQUE INDEX "sub_product_images_subProductId_mediaId_key" ON "sub_product_images"("subProductId", "mediaId");

-- AddForeignKey
ALTER TABLE "sub_products" ADD CONSTRAINT "sub_products_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_products" ADD CONSTRAINT "sub_products_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_products" ADD CONSTRAINT "sub_products_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_product_images" ADD CONSTRAINT "sub_product_images_subProductId_fkey" FOREIGN KEY ("subProductId") REFERENCES "sub_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_product_images" ADD CONSTRAINT "sub_product_images_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Hand-added guard: sort order is not negative.
ALTER TABLE "sub_products" ADD CONSTRAINT "sub_products_sort_order_valid" CHECK ("sortOrder" >= 0);
