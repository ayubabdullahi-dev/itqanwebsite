import { existsSync } from "node:fs";

import { defineConfig } from "prisma/config";

// Load api/.env for local CLI use (migrate, studio). In hosted environments
// the variables come from the platform. Node's built-in loader is used
// instead of the dotenv package; it never overrides variables already set.
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  // Needed only for migrate/introspect commands; `prisma generate` works
  // without a database, so a missing URL is allowed here.
  datasource: {
    url: process.env["DATABASE_URL"],
    // Only needed by `migrate dev` when the server can't create a temporary
    // database itself (e.g. the local prisma dev server). Not used in production.
    shadowDatabaseUrl: process.env["SHADOW_DATABASE_URL"],
  },
});
