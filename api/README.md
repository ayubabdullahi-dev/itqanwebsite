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
