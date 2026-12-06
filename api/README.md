# ITQAAN API

Express 5 REST API for the ITQAAN website and admin dashboard, with Prisma 7
and PostgreSQL on Neon. Architecture: see `docs/PHASE_0_PROJECT_DISCOVERY.md`.

## Run locally

```bash
# from the repository root
npm install
cp api/.env.example api/.env     # then fill in DATABASE_URL (optional at first)
npm run dev:api                  # http://localhost:4000/api/health
```

Without `DATABASE_URL` the API still runs; `/api/health` reports
`"database": "not_configured"`.

## Scripts (run from the repository root)

| Command | What it does |
|---|---|
| `npm run dev:api` | Builds `@itqaan/shared`, generates the Prisma client, starts the API with reload |
| `npm test` | Shared + API test suites (Vitest + Supertest) |
| `npm run typecheck` | Strict TypeScript check |
| `npm run build` | Compiles shared and API to `dist/` |
| `npm run start -w @itqaan/api` | Runs the compiled API |

## Environment

| Variable | Default | Notes |
|---|---|---|
| `NODE_ENV` | `development` | `production` requires `DATABASE_URL` and https origins |
| `PORT` / `HOST` | `4000` / `0.0.0.0` | |
| `DATABASE_URL` | none | Neon connection string (`postgresql://…?sslmode=require`) |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated website and admin origins |
| `LOG_LEVEL` | `info` | `debug` locally |
| `TRUST_PROXY` | `0` | Number of proxies in front of the API |
| `JSON_BODY_LIMIT` | `100kb` | |

Invalid configuration stops the server at startup with a list of problems
(variable names only, never values).

## Staff sign-in (Phase 3)

| Endpoint | Auth | Purpose |
|---|---|---|
| `POST /api/auth/login` | – | `{ email, password }` → session (user + access and refresh tokens) |
| `POST /api/auth/refresh` | – | `{ refreshToken }` → new session (the old refresh token stops working) |
| `POST /api/auth/logout` | – | `{ refreshToken }` → 204, ends that session |
| `POST /api/auth/logout-all` | Bearer | Ends every session of the user, immediately |
| `GET /api/auth/me` | Bearer | Current user |
| `PATCH /api/auth/me` | Bearer | `{ themePreference: "LIGHT" \| "DARK" \| "SYSTEM" }` |

- **Passwords:** bcrypt (cost 12), at least 12 characters.
  - Wrong passwords and unknown emails get the same answer and take the same time.
  - 5 wrong passwords lock the account for 15 minutes.
  - Sign-in is also rate-limited per IP and email.
- **Access tokens:** JWT (HS256), 15 minutes. Every request re-checks the user, so disabling an account, changing a role or "sign out everywhere" applies at once.
- **Refresh tokens:**
  - Random 256-bit tokens, stored only as SHA-256 hashes.
  - They rotate on every use.
  - Replaying an old one (after a 20-second grace for parallel requests) revokes the whole session.
- **Roles:** `requireAuth` then `requireRole("ADMIN")`. Roles come from the database, not the token.

**Create the first administrator** (there is no public sign-up):

```bash
npm run user:create -w @itqaan/api -- --email you@itqanict.com --name "Your Name"            # ADMIN
npm run user:create -w @itqaan/api -- --email editor@itqanict.com --name "Editor" --role EDITOR
npm run user:create -w @itqaan/api -- --email you@itqanict.com --reset-password             # also signs them out everywhere
```

The password is prompted (hidden), or taken from `ITQAAN_USER_PASSWORD`. It is never accepted as an argument.

**Database migrations:**
- `npm run db:migrate -w @itqaan/api` creates and applies a migration in development.
- `npm run db:deploy -w @itqaan/api` applies pending migrations (production and CI).

**Tests:**
- The integration tests use `TEST_DATABASE_URL` only, and wipe it.
- They refuse to run if it equals `DATABASE_URL`, or if it contains any account outside `@itqaan.test`.
- With a local `prisma dev` server, use a **separate instance** for tests: that server ignores the database name in the URL.

## Conventions

- **Errors:** every error response is `{ "error": { "code", "message", "details?" } }`
  (type `ApiErrorBody` in `@itqaan/shared`). Throw `HttpError` from routes;
  unexpected errors become a generic 500 and are logged with the request id.
- **Validation:** `validate({ body, query, params })` with Zod schemas, ideally
  shared with the dashboard through `@itqaan/shared`.
- **Origins:** browser requests from origins not in `CORS_ORIGINS` get 403;
  requests without an `Origin` (server-to-server) are allowed.
- **Logs:** JSON lines in production, pretty locally; auth headers, cookies,
  passwords and tokens are redacted. Each response carries `X-Request-Id`.
- **Database:** models are added per phase in `prisma/schema.prisma`; the
  client is generated into `src/generated/prisma` (git-ignored).
