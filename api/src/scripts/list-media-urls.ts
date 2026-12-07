import { existsSync } from "node:fs";

import { createPrisma } from "../lib/prisma.js";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
if (!url) process.exit(1);

const db = createPrisma(url);
const items = await db.media.findMany({ select: { originalName: true, url: true, storageKey: true } });
for (const m of items) console.log(m.originalName, "\n ", m.url, "\n");
await db.$disconnect();