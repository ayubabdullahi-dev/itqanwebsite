import { z } from "zod";

/**
 * Environment configuration, validated once at startup. The server refuses to
 * start with a clear list of problems rather than failing later at runtime.
 * Values are never printed, only variable names, so secrets can't leak into logs.
 */

const origins = z
  .string()
  .transform((value) =>
    value
      .split(",")
      .map((o) => o.trim().replace(/\/+$/, ""))
      .filter(Boolean)
  )
  .pipe(z.array(z.url({ protocol: /^https?$/ })).min(1));

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    HOST: z.string().default("0.0.0.0"),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    /** Neon/PostgreSQL connection string. Optional in development so the API can run without a database. */
    DATABASE_URL: z
      .string()
      .regex(/^postgres(ql)?:\/\//, "must be a postgres:// or postgresql:// connection string")
      .optional(),
    /** Comma-separated browser origins allowed to call the API (website, admin). */
    /**
     * Most database connections the API opens (default: the driver's 10). Set 1
     * for the local `prisma dev` server, which handles one connection at a time.
     */
    DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(50).optional(),
    CORS_ORIGINS: origins.default(["http://localhost:3000"]),
    LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
    /** Number of reverse proxies in front of the API (for correct client IPs). */
    TRUST_PROXY: z.coerce.number().int().min(0).max(10).default(0),
    JSON_BODY_LIMIT: z.string().regex(/^\d+(b|kb|mb)$/).default("100kb"),
    /** Secret for signing access tokens (HS256). At least 32 random characters. */
    JWT_SECRET: z.string().min(32, "must be at least 32 characters (generate one with: openssl rand -base64 48)"),
    /** Access tokens are short-lived; sessions continue via refresh tokens. */
    ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().min(60).max(3600).default(900),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(30),
    /** Where uploaded images are kept: Supabase Storage (production) or local disk (development). */
    STORAGE_DRIVER: z.enum(["local", "supabase"]).default("local"),
    /** Local driver: folder for files, relative to the API's working directory. */
    LOCAL_STORAGE_DIR: z.string().default("storage"),
    /**
     * Optional public address in front of stored files (e.g. a custom domain or CDN).
     * Defaults: Supabase → the bucket's public URL; local → this API (http://localhost:PORT).
     */
    MEDIA_PUBLIC_BASE_URL: z.url({ protocol: /^https?$/ }).optional(),
    /** Supabase project URL, e.g. https://abcdefgh.supabase.co */
    SUPABASE_URL: z.url({ protocol: /^https$/ }).optional(),
    /** Server-side secret key (sb_secret_… or the legacy service_role key). Never sent to browsers. */
    SUPABASE_SECRET_KEY: z.string().min(20).optional(),
    SUPABASE_STORAGE_BUCKET: z.string().regex(/^[a-z0-9][a-z0-9._-]{1,62}$/, "must be a valid bucket name").default("itqaan-media"),
  })
  .superRefine((env, ctx) => {
    if (env.STORAGE_DRIVER === "supabase") {
      for (const key of ["SUPABASE_URL", "SUPABASE_SECRET_KEY"] as const) {
        if (!env[key]) ctx.addIssue({ code: "custom", path: [key], message: "is required when STORAGE_DRIVER=supabase" });
      }
    }
    if (env.NODE_ENV !== "production") return;
    if (env.STORAGE_DRIVER !== "supabase") {
      ctx.addIssue({ code: "custom", path: ["STORAGE_DRIVER"], message: "must be supabase in production (local disk is for development)" });
    }
    if (!env.DATABASE_URL) {
      ctx.addIssue({ code: "custom", path: ["DATABASE_URL"], message: "is required in production" });
    }
    for (const origin of env.CORS_ORIGINS) {
      if (!origin.startsWith("https://")) {
        ctx.addIssue({ code: "custom", path: ["CORS_ORIGINS"], message: `must use https in production (${origin})` });
      }
    }
  });

export type Env = z.output<typeof envSchema>;

export class EnvError extends Error {
  constructor(public readonly problems: string[]) {
    super(`Invalid environment configuration:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
    this.name = "EnvError";
  }
}

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  // Treat empty strings as "not set" so `FOO=` in a .env file falls back to defaults.
  const cleaned = Object.fromEntries(Object.entries(source).filter(([, v]) => v !== undefined && v !== ""));
  const result = envSchema.safeParse(cleaned);
  if (!result.success) {
    throw new EnvError(result.error.issues.map((i) => `${i.path.join(".") || "env"}: ${i.message}`));
  }
  return result.data;
}
