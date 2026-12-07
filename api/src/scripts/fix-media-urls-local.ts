/**
 * When files are on local disk but media.url still points at Supabase
 * (MEDIA_PUBLIC_BASE_URL was set during import), thumbnails break.
 *
 *   npx tsx src/scripts/fix-media-urls-local.ts
 */
import { existsSync } from "node:fs";

import { loadEnv } from "../config/env.js";
import { createPrisma } from "../lib/prisma.js";
import { createStorage } from "../media/storage.js";

if (existsSync(".env")) process.loadEnvFile(".env");
const env = loadEnv();
if (!env.DATABASE_URL) process.exit(1);
if (env.STORAGE_DRIVER !== "local") {
  console.error("This script is only for STORAGE_DRIVER=local");
  process.exit(1);
}

const storage = createStorage(env);
const db = createPrisma(env.DATABASE_URL, { poolMax: 1 });

const items = await db.media.findMany({ select: { id: true, storageKey: true, url: true } });
let fixed = 0;
for (const item of items) {
  const correct = storage.publicUrl(item.storageKey);
  if (item.url === correct) continue;
  await db.media.update({ where: { id: item.id }, data: { url: correct } });
  console.log(`✓ ${item.storageKey}\n  ${correct}`);
  fixed++;
}
console.log(fixed ? `Updated ${fixed} media URL(s).` : "All media URLs were already correct.");
await db.$disconnect();