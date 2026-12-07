# Phase 0 – Project Discovery, Architecture & Design System Foundation

**Project:** ITQAAN Technology Solutions website + Admin Dashboard
**Date:** 5 December 2026 · **Revision 2** (approved decisions incorporated)
**Branch inspected:** `feature/products` @ `998f42e`
**Type:** inspection and planning only. No code, styles, packages, schemas or APIs were changed.
**Related:** `docs/ITQAAN_WEBSITE_CONTENT_INSPECTION.md` (content inventory, 5 Dec 2026).

Labels: **Existing** = in the repository today · **Proposed** = recommendation · **Approved** = confirmed by the project owner · **Decision** = still needs approval.

### Revision 2 changes
- **D1 approved:** Primary `#425AA8`, Secondary `#A9CF38`, Accent `#0E1B3D`. These are **initial defaults** and can be changed at runtime.
- **D7 approved:** light and dark mode for **both** the public website and the admin dashboard, with a theme toggle and a persistent preference.
- **New approved module: Brand Identity Settings.**
  - Logo management.
  - The three brand colours, each with a picker, HEX input, live preview and save.
  - Stored in Neon, managed by Express, applied without redeploying.
- **Updated:** colour strategy (§5), dark mode (§6), modules (§8), entities (§9), API (§10), security (§11), phases (§12), decisions (§13).
- **D1b, D2, D3:** recommendations stand but were **not explicitly confirmed** in the approval. Listed as open in §13.

---

## 1. Existing project architecture

**One Next.js application, with no backend, database or authentication.**

- **Content:** every page reads hard-coded TypeScript data files in `web/lib/` or inline text in components.
- **Only server endpoint:** `app/api/weather/route.ts`, a proxy to Open-Meteo for the hero sky.
- **Contact form:** opens the visitor's email app (`mailto:`); nothing is stored.
- **`next.config.ts`:**
  - `cacheComponents: true` and `partialPrefetching: true`.
  - Turbopack CSS rule for Tailwind.
  - `experimental.agentFeedback`.
- **Rendering:**
  - All 8 static pages are pre-rendered.
  - The 4 dynamic routes use `generateStaticParams` with params read inside `<Suspense>`: `/services/[slug]`, `/products/[slug]`, `/blog/[slug]`, `/help-center/[slug]`.
- **Root layout:** `app/layout.tsx` renders `Header`, the page and `SiteFooter`. `Tobbar` is commented out by the latest commit.

## 2. Folder structure and technology stack

```
itqanwebsite/                 (git repo)
├── docs/                     PDF system doc, content inspection, this report (untracked)
├── package-lock.json         91 bytes, stray root lockfile (no root package.json)
└── web/                      the Next.js app
    ├── app/                  routes: /, about, blog(+[slug]), contact, faqs, help-center(+[slug]),
    │                         products(+[slug]), services(+[slug]), not-found, api/weather
    ├── components/           Header, Hero, MegaMenu, Partner, About, ServicesSection, …
    │   ├── blog/ contact/ faqs/ help/ home/ products/ services/
    │   └── ui/button.tsx     the ONLY shadcn component installed
    ├── lib/                  about, blog, faqs, help, products, services (content) + utils
    ├── public/images/        about/team.jpg, hero/collaboration.jpg, blog/*.jpg (5)
    ├── app/globals.css       all design tokens (Tailwind 4 CSS-first, no tailwind.config)
    ├── components.json       shadcn config
    ├── AGENTS.md             "read node_modules/next/dist/docs before coding"
    └── next.config.ts
```

| Area | Package | Version |
|---|---|---|
| Framework | `next` | 16.4.6 |
| UI runtime | `react`, `react-dom` | 19.3.0 |
| Language | TypeScript | strict |
| Styling | `tailwindcss` (+ `@tailwindcss/turbopack`), `tw-animate-css` | 4.x / 1.4.0 |
| Components | `shadcn` CLI 4.23.1, style **`base-nova`**, primitives from **`@base-ui/react` 1.9.0** (not Radix) | – |
| Utilities | `class-variance-authority`, `cn` package | 0.7.1 / 0.5.2 |
| Icons | `lucide-react` | 1.84.0 |
| Motion | `gsap` 3.15.1, `framer-motion` 14.14.0 | – |
| Backend / DB / auth / tests | none installed | – |

**Notes:**
- `components/ui/button.tsx` imports `cn` from the `cn` npm package, while `lib/utils.ts` exports its own `cn`. There are two helpers with the same name.
- `components/ResourcePage.tsx` and the template SVGs in `public/` are unused.

## 3. Frontend / backend separation (Approved stack)

**Flow:** Next.js public website + Next.js admin dashboard → **Express REST API** → Prisma → **Neon PostgreSQL**. Next.js Route Handlers do **not** replace Express.

### 3.1 Proposed repository layout (npm workspaces)
```
itqanwebsite/
├── package.json          workspaces: ["web", "api", "packages/*"]
├── web/                  Next.js: public site + admin dashboard (app/admin, pending D3)
├── api/                  Express + TypeScript
│   ├── prisma/schema.prisma, migrations/
│   └── src/
│       ├── app.ts, server.ts, config/env.ts (Zod-validated env)
│       ├── middleware/   auth (JWT), requireRole, validate (Zod), errorHandler, rateLimit
│       └── modules/      auth, users, media, brand-settings, product-categories, products,
│                         sub-products, blog-categories, blog-posts
│                         (route → controller → service → Prisma)
└── packages/shared/      Zod schemas, types, brand defaults, colour/contrast helpers
```

### 3.2 Who talks to whom
| Caller | How | Notes |
|---|---|---|
| Public pages (Server Components) | `GET` Express public endpoints (published records only) inside `'use cache'` functions with `cacheTag(...)`, `cacheLife('max')` | Pages stay pre-rendered. The Next.js docs (`01-getting-started/09-revalidating.md`) recommend `cacheTag` + a long `cacheLife`, invalidated on change, for CMS content. |
| Express → Next.js | After a change, Express calls a protected Next.js endpoint (`POST /api/revalidate`, shared secret) that runs `revalidateTag(tag, 'max')` | Cache invalidation only; all business logic stays in Express. `revalidateTag` can only run inside Next.js. |
| Admin dashboard | Server Components and Server Actions call Express with the user's JWT, read from an httpOnly cookie. After its own save, a Server Action can also call `updateTag(tag)` so the admin sees the change immediately. | `updateTag` is Server-Action-only "read your own writes" (`03-api-reference/04-functions/updateTag.md`). |
| Images and logos | Express uploads to object storage; a `Media` row stores URL and dimensions | `next.config.ts` `images.remotePatterns` must allow the storage host. |

**`next build` needs the API reachable,** because it pre-renders from it. Otherwise every fetch must fall back safely (brand: code defaults; lists: empty state).

## 4. Current design system audit (Existing)

### 4.1 Where colours are defined
`app/globals.css` contains **two token systems side by side:**

| Token | Value today | Used by |
|---|---|---|
| `--primary-color` | `#425aa8` (brand blue) | `@theme inline` maps `--color-primary` to it, so **utilities** `bg-primary`, `text-primary` are brand blue |
| `--secondary-color` | `#a9cf38` (brand lime) | `--color-secondary`, so `bg-secondary`, `text-secondary` are lime |
| `--primary` (shadcn) | `oklch(0.205 0 0)`, **near-black** | Anything reading `var(--primary)` directly (shadcn components) |
| `--secondary`, `--accent`, `--muted` (shadcn) | neutral greys | `components/ui/button.tsx` secondary hover, outline, ghost |
| `--primary-foreground`, `--ring`, `--border`, `--input` | neutral defaults | Button text, focus rings, borders |
| `--chart-*`, `--sidebar-*` | neutral defaults (dark sidebar has a stray violet `oklch(0.488 0.243 264)`) | Not used yet |

Measured in the browser: `--primary` resolves to near-black while `bg-primary` renders blue. **The third brand colour, navy `#0e1b3d`, has no token at all.**

### 4.2 Hard-coded colours
| Colour | Occurrences | Meaning | Plan |
|---|---|---|---|
| `#0e1b3d` (navy) | **349** + 29 `rgba(14,27,61,…)` | Headings, body text (`/70`, `/55`), dark buttons, CTA bands, borders (`/8`, `/10`) | Accent and ink semantic tokens |
| `color-mix(… var(--color-secondary), #0e1b3d 18%)` "lime ink" | 16 | Readable lime on light backgrounds | `--secondary-ink` |
| `color-mix(in oklab, #0e1b3d 2%, white)` "panel" | 6 | Soft section background | `--surface-subtle` |
| `#f3f5f9`, `#f6f8fc`, `#f8f9fb`, `#f7f8fb`, `#f1f3f7`, `#e9eef6` … | 38 | Navy-tinted light greys | `--muted` / `--surface-subtle` |
| `rgba(169,207,56,…)`, `rgba(66,90,168,…)` | 12 / 8 | Lime and blue glows | Derived from `--secondary` / `--primary` |
| `#102b27` (dark green) + `#dce8b6`, `rgba(16,43,39,…)` | 15 | **Off-brand**, `components/About.tsx` | Accent/neutral tokens |
| `#18181B` | 2 | `Header.tsx`, `MegaMenu.tsx` (mobile) | `--foreground` |
| `#777777`, `#777b82`, `#696b70` | 3 | `Partner.tsx` | `--muted-foreground` |
| `#651416` (maroon) | 2 | `Tobbar.tsx` (disabled) | Token if the top bar returns |
| Tailwind `slate-*`, `stone-*` | ~40 | `components/contact/*`, `SiteFooter.tsx`, `Header.tsx` (mobile menu) | Semantic tokens |
| Hero sky gradients `#0171e3`, `#56a3fb`, `#acccea`, `#0a2a6b`, `#0a3d8f` … | ~15 | Illustration (`Hero.tsx`) | **Exempt** (see D17) |
| Mock-up window dots `#ff5f57`, `#febc2e`, `#28c840`, `#d93a32` | 5 | Illustration (`AppMockup.tsx`, `FeatureSnippet.tsx`) | Exempt; red could use `--destructive` |
| Product accents `#5f8a17`, `#0171e3`; blog "Cloud" pill `#0171e3` | data | `lib/products.ts`, `lib/blog.ts` | Token names (D6) |

### 4.3 Typography (verified in the browser)
- `app/layout.tsx` loads **Inter**, **Poppins** and **Geist**; Geist registers itself as `--font-sans`.
- **What renders:** body text **Geist**; headings and nav **Poppins**; the `font-sans` utility (shadcn Button) **Inter**.
- Paragraphs and buttons therefore use different typefaces (D2).

### 4.4 Components
| Element | Existing state |
|---|---|
| Buttons | shadcn `Button` used only in `Hero.tsx`, `ContactForm.tsx`, `Tobbar.tsx` (always overridden). About **15 hand-built pill links** (`h-11`/`h-12`, `rounded-full`) in four styles. |
| Inputs | Hand-styled in `ContactForm.tsx`, `HelpSearch.tsx`, `FaqExplorer.tsx`; no shared `Input`/`Label`/`Textarea`. |
| Cards | Radii `rounded-[1.25rem]` … `[2.5rem]`, `2xl`, `3xl`; borders via `ring-[#0e1b3d]/8–10`. |
| Tables, dialogs, dropdowns, toasts, sidebars | **None exist.** Mega menus are custom; FAQs use `<details>`. |
| Dark mode | `.dark` tokens exist (shadcn defaults) but are never applied: no toggle, no `dark:` usage outside `button.tsx`. |

### 4.5 Brand logo today
**There is no logo image file.** The brand mark is code, duplicated in several places:

| Place | Markup | Behaviour |
|---|---|---|
| `components/Header.tsx` | Blue "I" badge + "Itqaan" wordmark (`data-logo-text`, `text-primary`) | **On scroll the header contracts into a pill and the wordmark collapses**, leaving only the "I" badge |
| `components/contact/SiteFooter.tsx` | Same badge + wordmark | Static |
| `components/blog/BlogParts.tsx` (`Author`) | "I" badge used as the author avatar | – |
| `app/about/page.tsx` (team placeholder) | Blue initial circle | – |
| `app/not-found.tsx` | "Itqaan Technology Solutions" text pill | – |

**Implications:**
- The header needs **two logo forms**: a full logo and a compact mark (D12).
- Today's blue wordmark would read poorly on a dark navy background, so dark mode needs either a light variant or automatic recolouring (§5.5).

### 4.6 Inconsistencies found
1. Brand tokens (`--primary-color`) and shadcn tokens (`--primary`) disagree.
2. Navy, the most-used colour (378 uses), is not a token.
3. Three grey families (navy-tinted hex, `slate-*`, `stone-*`/`#777…`).
4. Off-brand dark green in the home About section.
5. Three fonts; body and button fonts differ.
6. Button styles duplicated as class strings instead of `Button` variants.
7. Two `cn` helpers.
8. The logo is duplicated markup, not one component.

## 5. Centralized brand colour strategy (Approved: D1)

### 5.1 Three brand variables, defaults in code, live values from the database
| Token | Default (Approved) | Runtime source |
|---|---|---|
| `--brand-primary` | `#425AA8` (Blue) | `BrandSettings.primaryColor` |
| `--brand-secondary` | `#A9CF38` (Lime) | `BrandSettings.secondaryColor` |
| `--brand-accent` | `#0E1B3D` (Navy) | `BrandSettings.accentColor` |

**Three layers:**
1. **Code defaults:** `web/app/theme/brand.css` declares the three variables with the approved defaults. They're used when no settings exist yet, or the API can't be reached during a build.
2. **Runtime override:**
   - The root layout fetches the active `BrandSettings` from Express (cached; §10.3).
   - It renders one small `<style>` tag in `<head>` that redefines only those variables (and their computed text colours, §5.4).
   - Because every other token is derived from these variables, **changing them in the dashboard re-themes the whole system with no frontend edit and no redeploy.**
3. **Semantic layer (§5.2):** derived in CSS with `color-mix()`. Components read only semantic tokens.

The public website and the admin dashboard read the **same record** and the **same CSS**. There is no separate admin palette.

### 5.2 Semantic layer (derived, never set per component)
| Semantic token | Light mode | Dark mode |
|---|---|---|
| `--primary` / `--primary-foreground` | `--brand-primary` / computed on-colour | `color-mix(--brand-primary, white 20%)` / computed |
| `--secondary` / `--secondary-foreground` | `--brand-secondary` / computed on-colour | `--brand-secondary` / computed |
| `--secondary-ink` (readable lime text) | `color-mix(--brand-secondary, --brand-accent 18%)` | `--brand-secondary` |
| `--accent` / `--accent-foreground` | `--brand-accent` / computed on-colour | `color-mix(--brand-accent, white 18%)` / computed |
| `--background` | white | `color-mix(--brand-accent, black 45%)` (deep navy) |
| `--card`, `--popover` | white | `color-mix(--brand-accent, black 25%)` |
| `--foreground` (ink) | neutral ink, default navy (D1b) | near-white, `color-mix(white 92%, --brand-accent)` |
| `--muted-foreground` | `color-mix(foreground 65%, background)` | same formula |
| `--border`, `--input` | `color-mix(foreground 10%, background)` | `color-mix(white 12%, background)` |
| `--muted`, `--surface-subtle` | foreground at 4% / 2% on the background | white at 6% / 3% on the background |
| `--ring` | `--brand-primary` | lightened primary |
| `--sidebar-*`, `--chart-1…3` | from brand tokens | from brand tokens |
| `--success`, `--warning`, `--destructive`, `--info` | **fixed semantic values, independent of the brand** | dark-mode equivalents |

### 5.3 Rules going forward
- Components use only semantic utilities (`bg-primary`, `text-foreground`, `border-border`, `bg-accent`, `text-secondary-ink`).
- **No hex or `[#…]` colours in components or pages**, except the documented illustration exemptions.
- Content colours (product accent, blog category colour) store a **token name**, not a hex value (D6).
- shadcn menus use `bg-accent` for item hover. Since `--accent` is navy, Phase 1 maps menu hover and selected states to `--muted`, and keeps `accent` for emphasis.
- **Proposed CI guard:** fail on new hex colours in `app/` and `components/` outside the exemption list.

### 5.4 Contrast safety for admin-chosen colours
Administrators can now pick **any** colour, so the system must keep text readable automatically:

- **On-colour text is computed, not guessed.**
  - On save, the API computes for each brand colour whether white or dark ink gives the higher WCAG contrast. The result is stored as `…Foreground`.
  - The same helper in `packages/shared` runs live in the colour picker.
  - CSS cannot do this reliably yet, because `contrast-color()` support is limited.
- **Live contrast report in the picker.** It checks the important pairs in **both modes** against WCAG AA:
  - Text on primary, secondary and accent buttons.
  - Links (primary) on the background.
  - `--secondary-ink` on the background.
  - Focus ring against the background.
- **Thresholds:** 4.5:1 for normal text, 3:1 for large text and UI components. Failing pairs are flagged before saving (D10: warn or block).
- **"Reset to defaults"** restores the approved colours in one click.

### 5.5 Logo strategy
- **Approach:**
  - A single `BrandLogo` component replaces every duplicated mark in §4.5.
  - It reads the active logo settings and **falls back to today's code-drawn "I" + "Itqaan" mark** when no logo has been uploaded. Until a logo is uploaded, the site therefore looks exactly as it does now.
- **Is a dark-mode variant necessary? Yes, recommended.**
  - Most uploaded logos are drawn for light backgrounds; a navy or blue logo is unreadable on the dark-mode background.
  - Support an optional **dark-mode logo**. If none is uploaded, the light logo is used, and the admin preview warns when its contrast on the dark background is low.
  - The code fallback mark is coloured with tokens, so it adapts to both modes without a second file.
- **Compact mark** for the contracted header pill: optional upload; if absent, the full logo is scaled (D12).
- **Accessibility:** `alt` comes from the company name setting ("ITQAAN Technology Solutions"); logos are links to `/`.

## 6. Light and dark mode strategy (Approved: D7, both applications)
- **Mechanism:** class-based (`.dark` on `<html>`), which already exists (`@custom-variant dark (&:is(.dark *))`).
- **Preference:**
  - Options: Light, Dark or System; **default System** (D13).
  - Stored in `localStorage` (and a cookie for the admin). It is applied by a tiny inline script in `<head>` **before first paint**, so there's no flash of the wrong theme.
  - A client-side script is used instead of reading the cookie on the server. With Cache Components, reading the cookie in the root layout would make every public page dynamic.
- **Admin users:** the preference is also saved in `User.themePreference`, so it follows them across devices.
- **Toggle:**
  - In the public header: desktop pill and mobile menu.
  - In the admin header.
  - Keyboard-operable with an `aria-label`.
- **Same source:** both modes and both applications derive from the same three brand variables (§5.2). Only background, foreground, border and contrast tokens differ between modes.
- **Prerequisite for the public site:** the ~450 hard-coded colours (§4.2) must become tokens first; otherwise dark mode would leave navy text on dark backgrounds.
- **Illustrations:**
  - The hero has its own day, dawn and night sky (`Hero.tsx`). Its link to the site theme is D17.
  - Stock photos and the code-drawn product mock-ups need a dark-mode review (frame and surface colours).
- **WCAG AA verification:**
  - A token contrast table for both modes (automated in `packages/shared` tests).
  - A manual check of key pages in both modes at 1440 and 390 px.
  - Optionally an automated accessibility scan in CI (package to be proposed in Phase 1).

## 7. Components requiring design-token standardization
| Priority | File(s) | Work |
|---|---|---|
| 1 | `app/globals.css`, new `app/theme/brand.css`, `app/layout.tsx` | Brand variables, semantic mapping (light and dark), single font setup (D2), theme script |
| 1 | `components/ui/button.tsx` | Brand variants (`primary`, `secondary`, `accent`, `outline`, `ghost`, `link`) and pill sizes (`h-11`, `h-12`, `rounded-full`) |
| 1 | New `BrandLogo`, `ThemeToggle` | Replace the logo markup in `Header.tsx`, `SiteFooter.tsx`, `BlogParts.tsx` (author avatar), `not-found.tsx` |
| 2 | `app/about/page.tsx` (36), `app/products/[slug]/page.tsx` (34), `app/services/[slug]/page.tsx` (23), `app/help-center/*` (37), `AppMockup.tsx` (17), `not-found.tsx` (16), `MegaMenu.tsx` (15), `app/services/page.tsx` (14), `HomeFaqs.tsx` and `FaqExplorer.tsx` (12 each), and the rest | Hex values to semantic tokens, plus `dark:`-safe surfaces |
| 2 | `components/contact/*`, `SiteFooter.tsx`, `Header.tsx` mobile menu | Replace `slate-*`/`stone-*`/`#18181B` |
| 2 | `components/About.tsx` | Replace off-brand green |
| 3 | `ContactForm.tsx`, `HelpSearch.tsx`, `FaqExplorer.tsx` | Shared `Input`/`Textarea` |
| 3 | Card radii | Three radius tokens (card, panel, pill) |
| New (admin) | shadcn `input`, `label`, `textarea`, `select`, `table`, `dialog`, `dropdown-menu`, `sonner`, `badge`, `tabs`, `sidebar`, `form` | Added via the shadcn CLI (`base-nova` / Base UI), themed only through tokens |

**Every standardization step in light mode must look identical before and after** (screenshot comparison per page at desktop and mobile widths). Dark mode is new and gets its own review.

## 8. Content management requirements and modules
| Module | What admins manage | Exists today? |
|---|---|---|
| Products | name, slug, category, tagline (2 parts), description, icon, status label, sectors, benefits, features, steps, FAQs, related service, images, SEO, publish status | **Yes:** 3 samples in `lib/products.ts` |
| Sub-products | parent product, name, slug, description, icon/image, features, screenshots | **No** (D4) |
| Product categories | name, slug, order | **Partly:** free-text `category` |
| Blogs | title, slug, excerpt, category, author, cover and alt, body (blocks), featured, publish date, SEO, status | **Yes:** 5 samples in `lib/blog.ts` |
| Blog categories | name, slug, colour token, order | **Yes:** 5 fixed values |
| Media | upload, alt text, dimensions, reuse, delete-if-unused | **Static only:** 7 JPGs |
| **Brand Identity Settings (Approved, new)** | **Logo** (light, optional dark, optional compact mark): upload, preview, replace, reset. **Primary, Secondary, Accent colours:** picker + HEX input + live preview + contrast report + save/apply + reset to defaults. | **No:** the logo is code-drawn (§4.5); colours are in `globals.css` |

### 8.1 Brand Identity Settings: functional requirements
- **Access:** **Admin role only** (not Editors). Recommended (D15).
- **Location:** dashboard section **"Brand Identity"** (Settings → Brand Identity).
- **Logo:**
  - Upload new, preview before saving, replace or remove (falls back to the code mark).
  - Separate slots for the light logo, dark logo (optional) and compact mark (optional, D12).
  - Formats per D11. Recommended size limit 1 MB, minimum height 64 px.
- **Colours:** for each of Primary, Secondary and Accent:
  - A colour picker and a HEX input that stay in sync.
  - Validation: `#RRGGBB`, case-insensitive, stored upper-case.
- **Preview before applying:**
  - A panel renders the real shared components with the **unsaved** values. The CSS variables are scoped to the preview container only, so the rest of the dashboard is unaffected until saving.
  - It shows the header with the logo, nav links, primary/secondary/accent buttons, a link, a form field with a focus ring, a card, a table row, the admin sidebar and status badges.
  - Light and dark mode side by side.
  - Optional: a "preview on the live site" link (D14).
- **Save/apply:** one action saves everything. The API validates the values, stores them, writes an audit entry and triggers revalidation. A confirmation names what changed.
- **Reset to defaults:** restores the approved colours and the code logo, after a confirmation dialog.
- **History:** each save is recorded in `AuditLog` (old → new values), so a previous palette can be restored manually. A one-click history is D16.
- **Out of scope** (unchanged, code-controlled):
  - Hero content and layout, button labels and destinations.
  - Section order and visibility, navigation structure.
  - Footer content and layout, page layouts and animations.
  - **Fonts are not editable.**

**Out of scope** for all content modules: services, help center, FAQs and About content remain code-controlled. Menus and the footer still list products automatically from the API.

## 9. Database entities and relationships (Proposed, no schema yet)
**Shared columns on every entity:** `id`, `createdAt`, `updatedAt`.
**Publishable entities also have:**
- `status` (DRAFT | PUBLISHED | ARCHIVED), `publishedAt`
- `createdById`, `updatedById`
- `sortOrder`
- unique `slug`

| Entity | Key fields | Relationships |
|---|---|---|
| `User` | name, email (unique), passwordHash, role (ADMIN \| EDITOR), isActive, lastLoginAt, **themePreference** (LIGHT \| DARK \| SYSTEM) | authors posts; updates records and brand settings |
| `RefreshToken` | userId, tokenHash, expiresAt, revokedAt, userAgent | N → 1 User |
| `AuditLog` | userId, action, entityType, entityId, changes (JSON: before/after) | N → 1 User |
| `Media` | url, storageKey, mimeType, sizeBytes, width, height, altText, blurDataUrl, **purpose** (CONTENT \| LOGO) | used by products, sub-products, posts, brand settings |
| **`BrandSettings`** (singleton: one row, fixed key `"active"`) | **primaryColor**, **secondaryColor**, **accentColor** (`#RRGGBB`); **primaryForeground**, **secondaryForeground**, **accentForeground** (computed on save); **logoLightMediaId**, **logoDarkMediaId?**, **logoMarkMediaId?** → Media; **version** (int, incremented on save); **updatedAt**; **updatedById** → User | N → 1 Media (×3, nullable); N → 1 User |
| `ProductCategory` | name, slug, sortOrder | 1 → N Product |
| `Product` | name, slug, categoryId, tagline lead and rest, description, icon (name), colorToken, statusLabel, sectors (JSON), benefits (JSON), steps (JSON), faqs (JSON), screen (JSON), relatedServiceSlug, coverMediaId, ogMediaId, seoTitle, seoDescription, isSample | N → 1 ProductCategory; 1 → N SubProduct, ProductFeature, ProductImage |
| `ProductFeature` | productId, title, text, icon, snippetKind, sortOrder | N → 1 Product |
| `ProductImage` | productId, mediaId, caption, sortOrder | Product ↔ Media |
| `SubProduct` | productId, name, slug (unique per product), summary, description, icon, imageMediaId, features (JSON), status, sortOrder, SEO | N → 1 Product (D4) |
| `BlogCategory` | name, slug, colorToken, sortOrder | 1 → N BlogPost |
| `BlogPost` | title, slug, excerpt, categoryId, authorId, coverMediaId, coverAlt, body (JSON blocks), isFeatured, seoTitle, seoDescription | N → 1 BlogCategory, N → 1 User |

**`BrandSettings` design notes:**
- **One row:** a fixed primary key, or a unique constant column, so a second row cannot be created.
- **Seeding:** the migration seeds it with the approved defaults and no logos.
- **`version`:**
  - Used for optimistic concurrency: a save must send the version it was editing, so two admins cannot silently overwrite each other.
  - Also included in the cache key.
- **Media references** are restricted to images with `purpose = LOGO`. A logo in use cannot be deleted from the Media library.
- **The approved defaults live in `packages/shared`,** used by the seed, the "reset" action and the frontend fallback CSS, so they're defined once.

**Other notes (unchanged):**
- `relatedServiceSlug` is a string validated against the code-defined service list.
- Icons are stored as names checked against a Lucide allow-list.
- Article bodies keep today's block format (`p`, `h2`, `ul`, `ol`, `quote`); no raw HTML is stored.

## 10. API requirements

### 10.1 Brand settings endpoints (Express)
| Method & path | Access | Purpose |
|---|---|---|
| `GET /api/public/brand-settings` | Public | Active colours + computed foregrounds, logo URLs (light/dark/mark, width, height), company name for `alt`, `version`, `updatedAt`. No user data. |
| `GET /api/admin/brand-settings` | ADMIN | Same, plus `updatedBy` and the defaults |
| `PUT /api/admin/brand-settings` | ADMIN | Body (Zod): `primaryColor`, `secondaryColor`, `accentColor` (`/^#[0-9A-Fa-f]{6}$/`), `logoLightMediaId?`, `logoDarkMediaId?`, `logoMarkMediaId?`, `version`. Validates that media exist and are logos; computes foregrounds; checks contrast (D10); saves; writes `AuditLog`; calls the Next.js revalidation endpoint with tag `brand`. Returns `409` on a version mismatch. |
| `POST /api/admin/brand-settings/reset` | ADMIN | Restore the defaults (same side effects) |
| `POST /api/admin/media` (existing plan) | ADMIN / EDITOR | Upload; `purpose: LOGO` uploads are ADMIN-only with stricter format and size rules (D11) |

### 10.2 Content endpoints (unchanged plan)
- **Public:** `GET` published products, product categories, sub-products, blog posts and blog categories.
- **Admin:** CRUD + publish/unpublish/archive for each module; `media` upload/list/delete.

### 10.3 Caching and revalidation for brand settings
| Step | Mechanism |
|---|---|
| Read | Root layout calls `getBrandSettings()`, a `'use cache'` function with `cacheTag('brand')` and `cacheLife('max')`. The result is part of every page's pre-rendered static shell, so there's no per-request database call and no layout shift. |
| Fallback | If the API fails (including during `next build`), the function returns the code defaults; the code logo mark renders. |
| Change | `PUT`/`reset` → Express → `POST /api/revalidate { tags: ["brand"] }` → `revalidateTag('brand', 'max')`. Every page is refreshed on its next visit: the first visitor may see the old colours once while fresh pages regenerate (stale-while-revalidate), and everyone after sees the new ones. |
| Admin sees it at once | The dashboard's save is a Server Action, which calls `updateTag('brand')` after Express confirms. The admin's next view is already fresh. |
| Logo images | The URL contains the media id (a new upload gives a new URL), so browsers and CDNs never show a stale logo. Old logos stay until deleted. |
| Scope note | `brand` is used by the root layout, so a brand change revalidates **all** pages. That's acceptable because brand changes are rare; content tags (`products`, `blog`) stay separate and narrow. |

**No frontend file edits and no redeploy are needed to change colours or logo.**

## 11. Security and authentication architecture (Proposed)
- **Passwords:** bcrypt, cost factor 12; a minimum length policy; never returned by the API.
- **Tokens:**
  - **Access JWT:** about 15 minutes; contains `sub`, `role`, `tokenVersion`.
  - **Refresh token:** random, stored **hashed**, rotated on use, revocable.
- **Storage:** httpOnly, Secure, SameSite=Lax cookies; **never `localStorage`.** The admin calls Express server-side, forwarding `Authorization: Bearer`.
- **Authorization:**
  - Express `requireAuth` + `requireRole` on every admin route. **Brand settings and logo uploads: ADMIN only.**
  - Next.js `proxy.ts` only redirects optimistically to `/admin/login`; the Next.js docs warn Proxy is not an authorization layer (`01-getting-started/16-proxy.md`).
  - Admin pages read the session behind `<Suspense>` (`02-guides/authentication-with-cache-components.md`).
- **Validation:** shared Zod schemas on every body, query and param.
- **Brand-specific safety:**
  - Colours are injected into CSS **only after strict `#RRGGBB` validation, both in the API and again when rendering the `<style>` tag.** No free text ever reaches CSS, which prevents CSS injection.
  - **Logos:**
    - Raster formats only (PNG, WebP), checked by file signature, not only the extension.
    - **SVG only if sanitized server-side (D11),** because SVG can contain scripts.
    - Served from the storage domain with `Content-Disposition` / content-type locked.
- **API hardening:** `helmet`, CORS allow-list, `express-rate-limit` on login, body size limits, a central error handler, request logging.
- **Uploads:** images only, signature-checked, size-limited, random keys, stored in object storage (D5).
- **Database:** Neon with SSL; separate development and production branches; Prisma migrations in version control; point-in-time restore.
- **Revalidation endpoint:** shared secret, compared in constant time; accepts only `{ tags: string[] }` from an allow-list (`brand`, `products`, `blog`, …).
- **Secrets:** environment variables only, validated by Zod at startup.
- **Audit:** every content and brand change is written to `AuditLog`.

## 12. Implementation phases and dependencies (updated)
| Phase | Deliverable | Depends on |
|---|---|---|
| **1A. Design tokens & components** | `brand.css` (approved defaults) + semantic tokens for **light and dark**; font fix; `Button` variants; `BrandLogo` (code mark fallback) and `ThemeToggle` components; theme preference script; shadcn form/table/dialog components; hard-coded colours replaced page by page. **Light mode must look identical** (screenshot-verified). | D1 ✓, D2, D1b |
| **1B. Public dark mode** | Toggle in the public header; every page, section, illustration and image reviewed in dark mode; WCAG AA contrast table for both modes | 1A, D13, D17 |
| **2. Monorepo + API skeleton** | npm workspaces; `api/` Express + TS; env validation; error handling; logging; health check; Prisma ↔ Neon; `packages/shared` (Zod schemas, brand defaults, contrast helper) | D3, D8, D9 |
| **3. Auth + admin shell** | `User` (with `themePreference`) / `RefreshToken`; login, refresh, logout, roles, rate limit; `/admin` login page and layout (sidebar, header, **theme toggle**), fully on the shared tokens | 1A, 2 |
| **4. Media library** | Upload, list, alt text, delete-if-unused, `purpose` field; `remotePatterns` | 3, D5, D11 |
| **5. Brand Identity Settings** | `BrandSettings` singleton + seed; brand endpoints; dashboard page (logo slots, pickers + HEX, scoped live preview in light and dark, contrast report, save, reset); root layout reads cached settings and injects the variables; revalidation endpoint + `updateTag`; `BrandLogo` reads the uploaded logos | 1A, 3, 4, D10, D12, D15 (D14, D16 optional) |
| **6. Product categories + Products** | CRUD + publish workflow + features + screenshots; public products pages, menus, footer and home read the API with `cacheTag('products')` | 3, 4 (revalidation endpoint from 5) |
| **7. Sub-products** | CRUD + public display | 6, D4 |
| **8. Blog categories + Blog posts** | CRUD, block editor, cover image, scheduling; public `/blog` reads the API | 3, 4 |
| **9. Migration & launch prep** | Import `lib/products.ts` and `lib/blog.ts` as **drafts / samples**; remove the data files after verification; deployment; full light and dark QA | 5–8 |

Phases 6 and 8 can run in parallel once 3–5 are done. 1B can run in parallel with 2–3.

**Packages to be proposed later (none installed now):**
- **`api`:**
  - `express`, `zod`, `prisma` + `@prisma/client`
  - `bcrypt`/`bcryptjs`, `jsonwebtoken`/`jose`
  - `cookie-parser`, `helmet`, `cors`, `express-rate-limit`
  - `multer` or a storage SDK, a logger (`pino`)
  - an SVG sanitizer only if D11 allows SVG
- **`web`:** shadcn components through the CLI; optionally an accessibility test tool. A colour-picker component is decided in Phase 5: the native `<input type="color">` + HEX field may be enough.

## 13. Decisions, risks and missing information

### Decision status
| # | Decision | Status |
|---|---|---|
| **D1** | Brand colours: Primary `#425AA8`, Secondary `#A9CF38`, Accent `#0E1B3D`, as initial **editable** defaults | **Approved** |
| D1b | Body text uses a neutral ink (default navy) rather than following the Accent automatically, so a bright Accent can't make text unreadable | **Open:** recommendation unchanged, not explicitly confirmed |
| D2 | Body font: Inter (intended) or Geist (renders today); Poppins for headings | **Open:** recommend Inter + Poppins, removing Geist; needs visual sign-off |
| D3 | Admin inside `web/` (`app/admin`) or a separate Next.js app | **Open:** recommend inside `web/`, as it's the simplest way to share one design system and one brand record |
| D4 | Definition and page design of a sub-product | **Decided: product modules with their own pages** (cards on the product page; /products/<product>/<module>) |
| D5 | Media storage provider (S3-compatible such as R2/S3, or Cloudinary) | **Decided: Supabase Storage** (public bucket, written only by the API; database stays on Neon) |
| D6 | Product and blog-category colours stored as brand token names, not hex | **Open:** recommended |
| **D7** | Light and dark mode for the public website and admin dashboard, with toggle and persistent preference | **Approved** |
| D8 | Hosting and domains for Next.js and Express | **Open:** needed before Phase 2 |
| D9 | Remove the stray root `package-lock.json` when creating the workspace root | **Open:** recommended |
| **D10** | Contrast failures in the brand colour picker: **warn** (allow saving) or **block** (no save until AA passes)? | **Built as warnings (Phase 5); awaiting confirmation.** Text colours are chosen automatically and always reach about 4:1 |
| **D11** | Allowed logo formats: PNG/WebP only, or also SVG (requires server-side sanitizing)? | **Built as recommended (Phase 5); awaiting confirmation.** See docs/DEPLOYMENT.md §5 |
| **D12** | Logo slots: full logo (light) required; dark logo optional; compact mark for the contracted header optional | **Built: main logo + optional dark-background logo; no compact mark yet (Phase 5); awaiting confirmation** |
| **D13** | Default theme for first-time visitors: System, Light or Dark | **Built as System (Phase 1B); awaiting confirmation** |
| **D14** | Preview: dashboard preview panel only, or also a "preview on live site" mode for unsaved colours? | **Built as recommended (Phase 5); awaiting confirmation.** See docs/DEPLOYMENT.md §5 |
| **D15** | Who may change brand settings | **Built as recommended (Phase 5); awaiting confirmation.** See docs/DEPLOYMENT.md §5 |
| **D16** | One-click restore of earlier palettes (history list) or audit log only | **Built: no history; reset to defaults; changes logged (Phase 5); awaiting confirmation** |
| **D17** | Hero sky artwork: keep its own fixed sky colours (exempt from the brand), and should site dark mode switch the hero to its night sky? | **New, open:** recommend keeping the sky exempt and showing the night sky in dark mode |

### Risks
- **Arbitrary colours:** admins may choose colours that fail contrast or clash; mitigated by the computed foregrounds, the live contrast report, D10 and reset-to-defaults.
- **Public dark mode is a large change:** about 450 hard-coded colours, illustrations and stock photos must be reviewed. It depends on finishing 1A first.
- **Visual regressions in light mode:** mitigated by before/after screenshots at 1440 and 390 px and small per-page commits.
- **Build depends on the API:** brand settings and content are fetched during `next build`; safe fallbacks (code defaults, empty states) are required.
- **Every page depends on the `brand` tag,** so a brand save makes the first request to each page regenerate it. That's acceptable for rare changes; frequent re-theming would add load.
- **Theme flash:** the theme must be applied by the inline head script before paint; reading the cookie on the server would make every public page dynamic under Cache Components.
- **Uploaded logo fit:** very wide, tall or low-contrast logos may not fit the header pill; mitigated by size guidance, the compact mark slot and the dark-background preview.
- **shadcn `base-nova` uses Base UI, not Radix:** generated components must follow the Base UI API.
- **bcrypt on Windows:** the native build can fail; `bcryptjs` is the fallback.
- ~~Duplicated `cn` helper~~: corrected in Phase 1A. `lib/utils.ts` only re-exports the `cn` package, so there is one implementation; `button.tsx` now imports it via `@/lib/utils` like everything else.
- **Earlier documents differ:** the 3 Dec system PDF (WhatsApp lead alerts, enquiries module) and the content inspection's broader modules are **outside the approved scope**.
- **Sample content:** products and posts are samples and must not be published as real during migration.

### Missing information
- The official ITQAAN logo files (light and dark versions, compact mark), if they exist.
- The real product list, categories and sub-product structure.
- Real blog authors.
- Hosting accounts: Neon project, API host, storage provider.

---

**Status:** Phase 0 report updated (Revision 2). No project files were modified. **Awaiting approval of the open decisions (D1b, D2–D6, D8–D17) before Phase 1A.** Phase 1A needs only D1b and D2.
