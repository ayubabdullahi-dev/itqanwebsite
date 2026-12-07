-- CreateTable
CREATE TABLE "brand_settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "primaryColor" VARCHAR(7) NOT NULL,
    "secondaryColor" VARCHAR(7) NOT NULL,
    "accentColor" VARCHAR(7) NOT NULL,
    "logoId" TEXT,
    "logoDarkId" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedById" TEXT,

    CONSTRAINT "brand_settings_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "brand_settings" ADD CONSTRAINT "brand_settings_logoId_fkey" FOREIGN KEY ("logoId") REFERENCES "media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "brand_settings" ADD CONSTRAINT "brand_settings_logoDarkId_fkey" FOREIGN KEY ("logoDarkId") REFERENCES "media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "brand_settings" ADD CONSTRAINT "brand_settings_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Hand-added guards: exactly one settings row, and only valid #RRGGBB colours.
ALTER TABLE "brand_settings" ADD CONSTRAINT "brand_settings_single_row" CHECK ("id" = 1);
ALTER TABLE "brand_settings" ADD CONSTRAINT "brand_settings_colors_hex" CHECK (
  "primaryColor" ~ '^#[0-9A-F]{6}$' AND "secondaryColor" ~ '^#[0-9A-F]{6}$' AND "accentColor" ~ '^#[0-9A-F]{6}$'
);
