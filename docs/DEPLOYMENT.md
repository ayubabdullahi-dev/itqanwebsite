# ITQAAN website: deployment and launch guide

Phase 9 deliverable. It explains how the system fits together, what each server needs, the order of the launch steps, and what still has to be decided or replaced before go-live.

## 1. How the system fits together

```
Visitors / staff ──HTTPS──▶  Next.js (web/)  ──server-to-server──▶  Express API (api/)  ──▶  Neon PostgreSQL
                             public site + /admin                   /api/...                   └▶ Supabase Storage (images)
```

- **Browsers only talk to the Next.js server.** The dashboard calls the API from Next.js on the server, and sign-in tokens live in httpOnly cookies scoped to `/admin`. The API can therefore sit on a private network address; it only needs to be reachable from the Next.js server.
- **Images** are uploaded through the API to Supabase Storage and served to visitors from the public bucket (or a custom domain or CDN in front of it).
- **Content updates go live without a redeploy.** Saving in the dashboard clears the matching cache tag (`brand-settings`, `products`, `blog`) on the Next.js server.

### Hosting requirement that follows from this (decision D8)

The Next.js cache is kept **in memory on the Next.js server**. Saving in the dashboard clears it on the server that handled the save. So:

- **Recommended:** run Next.js as **one long-running Node.js server** (a VPS, a container service with a single instance, or a platform that runs `next start`). Every change then shows up immediately.
- **Serverless or several instances:** other instances keep their cached pages until those expire (at most an hour for content). Either accept that delay or configure a shared cache handler (Next.js `cacheHandlers`, for example backed by Redis) before launch.

The API is a normal long-running Node.js server (`node dist/server.js`) and can run next to Next.js or separately.

## 2. Settings

Invalid or missing settings stop each server at start-up with a list of the problems (names only, never values).

### API (`api/`, see `api/.env.example`)

| Variable | Production value |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` / `HOST` | Port to listen on (default `4000`) / `0.0.0.0` |
| `DATABASE_URL` | Neon **production** branch, pooled connection string (`…?sslmode=require`) |
| `CORS_ORIGINS` | `https://itqanict.com` (the website's address; must be https) |
| `TRUST_PROXY` | Number of proxies in front of the API (e.g. `1`), so rate limits see real visitor addresses |
| `JWT_SECRET` | Long random value: `openssl rand -base64 48`. Changing it signs everyone out |
| `STORAGE_DRIVER` | `supabase` (required in production) |
| `SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `SUPABASE_SECRET_KEY` | Server-side secret key (`sb_secret_…`). **Never** give it to the website or a browser |
| `SUPABASE_STORAGE_BUCKET` | `itqaan-media` (default) |
| `MEDIA_PUBLIC_BASE_URL` | Optional custom domain or CDN in front of the bucket |
| `LOG_LEVEL` | `info` |

Leave `DATABASE_POOL_MAX` unset in production (it is only for the local `prisma dev` database).

### Website (`web/`, see `web/.env.example`)

| Variable | Production value |
|---|---|
| `API_URL` | Where the Next.js server reaches the API, e.g. `http://127.0.0.1:4000` or the private address |
| `MEDIA_PUBLIC_BASE_URL` | The bucket's public address, `https://<project-ref>.supabase.co/storage/v1/object/public/itqaan-media` (or the custom domain), so Next.js can optimise images |
| `SITE_URL` | `https://itqanict.com` (default in production). Used by the sitemap, robots.txt and social previews |

## 3. Launch steps (in order)

1. **Neon:** create a production branch (keep the development branch for testing) and turn on point-in-time restore.
2. **Supabase:** create the project and a **public** bucket `itqaan-media`. Optionally limit it to `image/jpeg, image/png, image/webp` and 10 MB. Copy the project URL and a secret key.
3. **Build:** from the repository root, `npm ci` then `npm run build` (shared package and API). In `web/`, `npm ci` then `npm run build`.
4. **Database:** `npm run db:deploy -w @itqaan/api` with the production `DATABASE_URL` (applies all migrations; never use `db:migrate` in production).
5. **First administrator:** `npm run user:create -w @itqaan/api -- --email <address> --name "<name>"`. The password is asked for (hidden), at least 12 characters.
6. **Content:** either
   - enter the real products and articles in the dashboard, or
   - run `npm run products:import-samples -w @itqaan/api` and `npm run blog:import-samples -w @itqaan/api` to start from the samples, then replace them (see §4).
7. **Start** the API (`npm run start -w @itqaan/api`) and the website (`npm run start` in `web/`) behind HTTPS on the chosen domain.
8. **Check:**
   - `GET /api/health` shows `"database":"up"`;
   - sign in at `/admin`, upload an image and change a colour in Brand identity: the public site should show it at once;
   - `/sitemap.xml` and `/robots.txt` show the real domain.
9. **Search engines:** submit `https://itqanict.com/sitemap.xml` in Google Search Console.

## 4. Before go-live: content to replace

- [ ] **Products:** the three sample products (marked "Sample" in the dashboard and on the site) → real products, or untick "Sample" once they're real.
- [ ] **Blog:** the five sample articles (no "Sample" badge, so easy to miss) → real articles with real author names.
- [ ] **Brand identity:** upload the official logo (PNG or WebP) and confirm the three colours.
- [ ] **Alt text:** every image in the media library marked "Missing alt text".
- [ ] **Code-controlled pages** (not in the dashboard, decision from Phase 0): services, help center, FAQs, About, contact details. Review the wording and contact information.
- [ ] **Staff accounts:** create an account per person (`user:create`, role `ADMIN` or `EDITOR`); don't share accounts.

## 5. Decisions

Settled during the build (recorded in `PHASE_0_PROJECT_DISCOVERY.md`):

| | Decision |
|---|---|
| D4 | Sub-products are product modules with their own pages |
| D5 | Media storage: Supabase Storage (database stays on Neon) |
| D6 | Product and category colours: brand colour token (recommended) or custom hex |

Built as recommended in Phase 0, **please confirm**:

| | As built |
|---|---|
| D13 | First-time visitors get the theme that matches their device setting (light or dark) |
| D10 | Contrast problems in Brand identity are **warnings** (text colours are chosen automatically and always reach about 4:1) |
| D11 | Logos: PNG or WebP only (no SVG) |
| D12 | Logo slots: main logo plus an optional logo for dark backgrounds; no separate compact mark yet |
| D14 | Brand preview inside the dashboard only |
| D15 | Only administrators change brand settings |
| D16 | No palette history; "Reset to ITQAAN defaults" restores the approved colours. Changes are written to the server log |

Still open:

| | Needed for |
|---|---|
| **D8** Hosting and domains | Deployment (see §1 for the cache requirement) |
| Neon production connection string, Supabase project and keys | Steps 1–2 |

## 6. Security notes

- **Website headers:** `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, a `Permissions-Policy` (location allowed only for the site's own weather feature), HSTS in production, and `frame-ancestors 'none'` on the dashboard.
- **No Content-Security-Policy on the website yet:** a strict policy needs per-request nonces for Next.js's inline scripts, which would make every page render on demand. Worth revisiting after launch. The API sends its own strict policy (helmet).
- **The API** refuses unknown browser origins, rate-limits sign-in, locks an account after 5 wrong passwords for 15 minutes, and checks every write with the same rules as the dashboard.
- **Uploads** are re-encoded (no SVG, no metadata), and files that are in use can't be deleted.
- **Secrets** (`JWT_SECRET`, `SUPABASE_SECRET_KEY`, database URLs) belong in the host's secret settings, never in the repository. `.env` files are git-ignored.
