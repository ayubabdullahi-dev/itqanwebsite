# ITQAAN Website – Content Inspection & Admin Dashboard Requirements

**Inspection date:** 5 December 2026
**Branch inspected:** `feature/products` (latest commit `998f42e`, "TOB BAR RMEOVE")
**Scope:** the entire `web/` project: `app/`, `components/`, `lib/`, `public/`, config files.
**Type:** inspection and documentation only. No code, design, schema or package was changed.

Legend used throughout:
- **Existing**: found in the code today.
- **Proposed**: a recommendation; nothing of the kind exists yet.
- **Clarify**: information the team must confirm.

---

## 1. Executive summary

- The public site has **12 page routes + a 404 page + 1 API route**, producing **45 public URLs** (8 static pages and 37 dynamic detail pages).
- **All content is hard-coded.** It lives in six TypeScript data files in `web/lib/` (`services.ts`, `products.ts`, `blog.ts`, `help.ts`, `faqs.ts`, `about.ts`) and in literal text inside components and pages. There is **no `data/` folder, no database, no CMS and no Prisma** (not in `package.json`).
- **The data files are already shaped like database records** (slug, title, summary, ordered lists, FAQs), so migrating them to PostgreSQL is straightforward. The main technical work is icons, images and rich-text bodies (see §13).
- **Real versus sample content:**
  - Real: services (13, marked "draft content" for wording review), company values, mission and vision, address and email.
  - Placeholders:
    - **Products:** 3 items, all `sample: true`.
    - **Blog:** 5 sample posts.
    - **Partners:** 8 invented names, displayed with the note "Sample names for design preview".
    - **Phone number:** a placeholder in a top bar that is currently switched off.
- **Not present anywhere on the site:** portfolio/projects, testimonials, blog tags, sub-products, team members, statistics, milestones, social-media links, Privacy Policy and Terms pages, `robots`/`sitemap`/Open Graph images.
- **Recommended:** **10 content modules** and **20 database entities** (plus 3 deferred until content exists). Navigation is best kept code-controlled, with menus generated from the Services and Products data as they are today. Portfolio, Testimonials and Tags should wait until real content exists.

---

## 2. Public routes inspected

| # | Route | File | Type | Data source today | URLs |
|---|---|---|---|---|---|
| 1 | `/` | `app/page.tsx` | Static | Several components + `lib/*` | 1 |
| 2 | `/about` | `app/about/page.tsx` | Static | Inline text + `lib/about.ts`, `lib/services.ts` | 1 |
| 3 | `/services` | `app/services/page.tsx` | Static | `lib/services.ts` + inline text | 1 |
| 4 | `/services/[slug]` | `app/services/[slug]/page.tsx` | Dynamic (`generateStaticParams`) | `lib/services.ts` | 13 |
| 5 | `/products` | `app/products/page.tsx` | Static | `lib/products.ts` | 1 |
| 6 | `/products/[slug]` | `app/products/[slug]/page.tsx` | Dynamic | `lib/products.ts` | 3 |
| 7 | `/blog` | `app/blog/page.tsx` | Static | `lib/blog.ts` | 1 |
| 8 | `/blog/[slug]` | `app/blog/[slug]/page.tsx` | Dynamic | `lib/blog.ts` | 5 |
| 9 | `/help-center` | `app/help-center/page.tsx` | Static | `lib/help.ts` | 1 |
| 10 | `/help-center/[slug]` | `app/help-center/[slug]/page.tsx` | Dynamic | `lib/help.ts` | 16 |
| 11 | `/faqs` | `app/faqs/page.tsx` | Static + FAQPage JSON-LD | `lib/faqs.ts` | 1 |
| 12 | `/contact` | `app/contact/page.tsx` → `components/contact/ContactPage.tsx` | Static | Inline text in `components/contact/*` | 1 |
| – | 404 | `app/not-found.tsx` | Static | Inline text | – |
| – | `/api/weather` | `app/api/weather/route.ts` | API (GET) | Open-Meteo proxy for the hero sky; not content | – |

**Shared layout:** `app/layout.tsx` renders `Header`, the page and `SiteFooter`. **`Tobbar` (top contact bar) is commented out** in the latest commit; its file still holds contact data.

**Unused files:**
- `components/ResourcePage.tsx` is not imported anywhere.
- `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg` and `window.svg` are Next.js template files that nothing references.

---

## 3. Complete content inventory

### 3.1 Homepage (`app/page.tsx`)
Section order: Hero → Partner → What We Do → About → Our Products → From Our Blog → FAQs.

| Section | File / component | Content (existing) |
|---|---|---|
| Hero | `components/Hero.tsx` (`Hero`) | **Eyebrow:** "Itqaan Technology Solutions".<br>**Headline:** `HEADLINE` constant, "Technology that moves / your business forward."<br>**Description:** "We design, develop and deliver smart technology solutions…"<br>**Primary CTA:** `PRIMARY_CTA` "Explore Our Services" → `/services`.<br>**Secondary CTA:** `SECONDARY_CTA` "Let's Talk" → `/contact`.<br>**Photo:** `public/images/hero/collaboration.jpg`, alt "Two ITQAAN team members collaborating on code at a laptop".<br>**Service chips:** `SERVICES` constant, 4 titles hard-coded that duplicate the service category titles.<br>**Atmosphere and weather widgets:** UI only. |
| Partners | `components/Partner.tsx` (`Partner`) | **Heading:** "Partner brands".<br>**Sub-text:** "Sample names for design preview."<br>**`PARTNER_ROWS`:** 8 invented names with one-line details (Studio One, Cloud Systems, Digital Works, Code Lab, Data Network, Bright Systems, Tech Collective, Innovation Hub).<br>**No logos, no links.** |
| What We Do | `components/ServicesSection.tsx` (`ServicesSection`) + `components/services/NotchedCard.tsx` | **Eyebrow:** "What We Do".<br>**Heading:** "Solutions built to power your growth".<br>**Intro paragraph.**<br>**4 cards** from `SERVICE_CATEGORIES` (title, summary, icon); the first is featured.<br>**Button:** "Explore All Services". |
| About preview | `components/About.tsx` (`About`) | **Eyebrow:** "About ITQAAN".<br>**Heading (rendered as `<h1>`):** "Technology built around people and purpose."<br>**Paragraph.**<br>**Link:** "Explore our services" → `/services`.<br>**Image:** reuses `hero/collaboration.jpg`.<br>**Badges:** "Mogadishu, Somalia" and "Our focus: People-first technology". |
| Our Products | `components/home/HomeProducts.tsx` | **Intro:** eyebrow, heading "Ready-made systems for how you work", text.<br>**Cards:** all products (mock-up, category, status, Sample badge, name, tagline).<br>**Button:** "Explore All Products". |
| From Our Blog | `components/home/HomeBlog.tsx` | **Intro:** eyebrow, heading, text.<br>**Posts:** the 3 newest, using `PostCard`.<br>**Button:** "Read All Articles". |
| FAQs | `components/home/HomeFaqs.tsx` | **Intro:** heading "Questions? We've got answers", text.<br>**Contact box:** "Still have questions?"<br>**Questions:** the **first question of each FAQ group** (5).<br>**Link:** "See all FAQs". |
| Shared intro | `components/home/SectionIntro.tsx` | Layout only. The text comes from the props above. |

**Not found on the homepage:** testimonials, statistics or counters, portfolio preview, hero video. The secondary CTA comment in `Hero.tsx` notes that "No company profile video exists yet".

### 3.2 About Us (`app/about/page.tsx`, `lib/about.ts`)
| Content | Where | Status |
|---|---|---|
| Hero badge "About ITQAAN", headline "Building technology that helps organizations thrive", intro | `app/about/page.tsx` | Existing, inline |
| Hero image `public/images/about/team.jpg`, alt "Two colleagues celebrating a success at their desk" | `app/about/page.tsx` | Existing (stock photo) |
| "Who we are" heading + 3 paragraphs (name meaning, Reef Tower HQ, belief statement) | `app/about/page.tsx` | Existing, inline |
| Mission, vision | `app/about/page.tsx` | Existing, inline |
| Core values (4: excellence, Integrity, Partnership, Innovation) with icons | `lib/about.ts` `VALUES` | Existing |
| "What we do" (4 service categories) | from `lib/services.ts` | Existing, derived |
| Company history / milestones | `lib/about.ts` `MILESTONES` | **Empty**; the section is hidden until it's filled |
| Statistics | `lib/about.ts` `STATS` | **Empty**; hidden |
| Team members | `lib/about.ts` `TEAM` (name, role only; no photo field) | **Empty**; hidden |
| Map | `components/contact/ContactMap.tsx` | Existing (shared) |
| Closing CTA "Let's build something great together" | `components/services/CtaBand.tsx` props | Existing |

### 3.3 Services (`lib/services.ts`)
- **4 categories:**
  - `software-development`
  - `ict-solutions`
  - `cloud-infrastructure`
  - `consultancy-support`
- **13 services:**

| Category | Service (slug) | Tagline (menu) |
|---|---|---|
| Software Development | Custom Software (`custom-software`) | Built around your workflows |
| | Websites & Web Apps (`web-development`) | Fast, responsive websites |
| | Mobile App Development (`mobile-apps`) | Android and iOS apps |
| | ERP & Business Systems (`business-systems`) | Run operations in one place |
| ICT Solutions | Network Infrastructure (`network-infrastructure`) | Cabling, Wi-Fi and networking |
| | IT Security (`it-security`) | Protect your systems and data |
| | Hardware & Systems Integration (`systems-integration`) | Devices that work together |
| Cloud & Infrastructure | Web Hosting (`web-hosting`) | Secure, fast hosting |
| | Domains & Business Email (`domains-email`) | Your domain, your email |
| | Cloud Servers & Migration (`cloud-servers`) | Move to the cloud safely |
| Consultancy & Support | IT Consultancy (`it-consultancy`) | Plan the right technology |
| | Managed IT Support (`managed-support`) | IT help when you need it |
| | Digital Transformation (`digital-transformation`) | From paper to digital |

- **Category fields:** slug, title, icon (Lucide component), summary, description, `process` (4 steps of title and text).
- **Service fields:**
  - slug, title, icon, tagline, summary
  - `intro` (paragraphs)
  - `includes` (checklist)
  - `benefits` (3 items of title and text)
  - `faqs` (**24 service FAQs in total**)
- **No images or illustrations** for any service; icons only.
- **Overview page text (inline in `app/services/page.tsx`):**
  - Banner: "Our Digital Services" plus a description.
  - "Service Overview" intro.
  - 3 "why" points: "Built around your goals", "Secure and reliable", "Support that stays".
  - `CtaBand` with its default text.
- **Detail page** (`app/services/[slug]/page.tsx`):
  - `PageBanner` with breadcrumbs.
  - `ServiceSidebar`: every service, grouped by category.
  - Intro, What's included, Benefits, Process, FAQs.
  - Related services: other services in the same category, computed.
  - CTA: "Let's talk about {service}".

### 3.4 Products (`lib/products.ts`)
| Product (slug) | Category | Status | Sample | Accent | Related service |
|---|---|---|---|---|---|
| School Management System (`school-management`) | Education | New | **yes** | `#425aa8` | ERP & Business Systems |
| Clinic Management System (`clinic-management`) | Healthcare | New | **yes** | `#5f8a17` | Custom Software |
| Inventory & POS System (`inventory-pos`) | Retail & Trade | Coming soon | **yes** | `#0171e3` | Custom Software |

- **Fields:**
  - slug, name, category (free text), icon, accent, `sample`, status (free text)
  - `tagline` (two parts), description, `sectors` (tags)
  - `screen` (menu labels and 3 stats, used for the drawn mock-up)
  - `benefits` (3), `features` (4 each, 12 in total; each feature has title, text, icon and `snippet` kind)
  - `steps`: **one `ONBOARDING` list shared by all products**
  - `faqs` (3 each, 9 in total)
  - `service` (label and href)
- **No product logos, screenshots or external links exist.** Product visuals are drawn in code by `components/products/AppMockup.tsx` and `FeatureSnippet.tsx`.
- **No "technologies" field exists.**
- **Where products appear:**
  - `/products`: alternating rows.
  - `/products/[slug]`, which includes:
    - Hero, benefits, feature split cards, "Who it's for", "How it works", FAQ, Other products, CTA.
    - `ProductSideNav` vertical rail (xl screens) and a horizontal sticky bar (smaller screens).
  - Navbar Products menu: `components/ProductsMenu.tsx` → `MegaMenu.tsx`.
  - Home: `HomeProducts`.
  - Footer Products column: `components/contact/SiteFooter.tsx`.

### 3.5 Sub-products
**None exist.**
- No product has a parent, child, module or sub-solution relationship in the data or the UI.
- The 4 **features** per product are content blocks on the product page, not separate products: they have no slug or page of their own.
- **Clarify:** whether real ITQAAN products have modules (e.g. a school system with Fees, Exams and Attendance modules) that need their own pages. If not, no sub-product entity is needed.

### 3.6 Blog (`lib/blog.ts`)
| Slug | Title | Category | Date | Featured | Cover |
|---|---|---|---|---|---|
| `digital-transformation-guide` | A practical guide to digital transformation for growing organizations | Insight | 2026-11-24 | yes | `blog/digital-transformation.jpg` |
| `choosing-web-hosting` | How to choose the right hosting for your business website | Cloud | 2026-11-17 | – | `blog/web-hosting.jpg` |
| `protect-business-cyber-threats` | Simple steps to protect your business from cyber threats | Security | 2026-11-10 | – | `blog/cyber-security.jpg` |
| `spreadsheets-vs-erp` | Spreadsheets or an ERP system: when is it time to switch? | Software | 2026-11-03 | – | `blog/erp-systems.jpg` |
| `professional-business-email` | Why every business needs a professional email address | Business | 2026-10-27 | – | `blog/business-email.jpg` |

- **Fields:** slug, title, excerpt, category (one of 5 fixed values), date, author {name, role}, cover, coverAlt, featured, `body` (blocks: `p`, `h2`, `ul`, `ol`, `quote`).
- **Computed fields:** reading time, from `readingTime()`.
- **Author:** all posts use one constant, "ITQAAN Team / Technology Solutions" (`TEAM`).
- **Category colours:** `CATEGORY_STYLES`, a design mapping.
- **Not present:** tags, per-post SEO fields, an updated date.
- **The file header marks the posts as SAMPLE CONTENT.**
- **Rendering:**
  - Listing: `app/blog/page.tsx` (featured post plus grid).
  - Article page: `app/blog/[slug]/page.tsx`.
  - Shared parts: `components/blog/BlogParts.tsx` (`PostCard`, `CategoryPill`, `Author`, `BlogCta`).
  - Article body: `components/ArticleBody.tsx`.

### 3.7 Help Center (`lib/help.ts`): exists, but not in the brief
- **6 collections:**
  - Getting Started
  - Websites & Hosting
  - Domains & Email
  - Software & Systems
  - Billing & Accounts
  - IT Support & Security
- **16 articles,** each with slug, title, summary and `body` (the same block format as the blog).
- **`POPULAR`:** 6 article slugs, hand-picked.
- **`SEARCH_INDEX`:** a client-side search index built from all articles, used by `components/help/HelpSearch.tsx`.
- **"Still need help?" box:** `components/help/HelpContact.tsx`.

### 3.8 FAQs (`lib/faqs.ts`)
- **5 groups:**
  - General
  - Services & Projects
  - Pricing & Payments
  - Support & Maintenance
  - Security & Data
- **21 questions.** The system documentation from 3 December said 20; the count in code is 21.
- **Pages that show them:**
  - `/faqs`: `components/faqs/FaqExplorer.tsx`, with search, topic tabs and an accordion, plus **FAQPage JSON-LD**.
  - Home: first question of each group.
- **Separately, FAQs live inside services (24) and products (9).** Total FAQs on the site: **54**.

### 3.9 Portfolio / Projects
**Not present.** There is no page, component, data or image for portfolio projects. Proposed only if ITQAAN has publishable projects (**Clarify**).

### 3.10 Testimonials
**Not present** anywhere. Proposed only when real, approved quotes exist (**Clarify**).

### 3.11 Partners and clients
- **Existing:** 8 placeholder names in `components/Partner.tsx`, shown publicly with the caption "Sample names for design preview".
- **Missing:** logos, links and descriptions (beyond the one-line `detail`).
- **Clarify:** the real partner/client list and permission to show their logos.

### 3.12 Contact information
The same facts are **duplicated in several files**:

| Fact | Value | Files |
|---|---|---|
| Email | `info@itqaanict.com` | `components/contact/SiteFooter.tsx`, `ContactMethods.tsx`, `ContactForm.tsx` (mailto), `Tobbar.tsx` (disabled) |
| Address | HQ, Reef Tower, Shangaani, Mogadishu, Somalia | `SiteFooter.tsx`, `ContactMethods.tsx`, `ContactMap.tsx` (`mapSearch`), `Tobbar.tsx`, plus prose in `app/about/page.tsx` and the `About.tsx` badge |
| Phone | **Placeholder** `+252 61 xxxxx` in `Tobbar.tsx` (disabled); contact page says "Phone number available on request" | `Tobbar.tsx`, `ContactMethods.tsx` |
| Map | Google Maps embed and link built from `mapSearch` | `ContactMap.tsx` |
| Social media | **None anywhere** (searched for Facebook, X/Twitter, LinkedIn, Instagram, TikTok, YouTube and WhatsApp) | – |

**Contact page text:**
- `ContactIntro`: "Get in touch", heading and paragraph.
- `ContactMethods`: 3 cards.
- `ContactForm`:
  - Labels: Your name, Your email, Message.
  - Button: "Contact us".
  - Note: "Submitting opens your email app…"
  - **The form saves nothing; it opens `mailto:`.**
- `StartToday`: "Enough talk. Let's build."

### 3.13 Navigation and footer
- **Header** (`components/Header.tsx`):
  - `navigationLinks`: Home, Services, Products.
  - `resourceLinks`: Blogs, Help Center, FAQs, About.
  - "Contact Us" button.
  - Text logo "Itqaan" with an "I" badge; there is no image logo.
- **Mega menus are generated from data:**
  - `ServicesMegaMenu.tsx`: `SERVICE_CATEGORIES`, plus the "Free consultation" card text and the footer note.
  - `ProductsMenu.tsx`: `PRODUCTS`, plus the "Custom build" card text.
  - Both render through the shared `MegaMenu.tsx`.
- **Footer** (`components/contact/SiteFooter.tsx`):
  - Logo and description: "We believe that the prospect presented by technology has never been more auspicious…"
  - **Products column:** generated from `PRODUCTS` plus "All Products".
  - **Resources:** About, FAQs, Blog. Help Center is missing here; **Clarify** whether it should be added.
  - **Get in touch:** email, address, "Need support? Contact us".
  - **Copyright:** "© 2026 Itqaan. All rights reserved." The year is hard-coded.
  - **"Privacy Policy" and "Terms & Conditions" are plain text, not links. Those pages do not exist.**

### 3.14 SEO and metadata
| Page | Title | Description | Other |
|---|---|---|---|
| Root default (`app/layout.tsx`) | **"Create Next App"** | **"Generated by create next app"** | Used by `/` and the 404 page, which define none |
| `/about` | About \| Itqaan | yes | – |
| `/services` | Services \| Itqaan | yes | – |
| `/services/[slug]` | `{title} \| Itqaan` | service summary | – |
| `/products` | Products \| Itqaan | yes | – |
| `/products/[slug]` | `{name} \| Itqaan` | product description | – |
| `/blog` | Blog \| Itqaan | yes | – |
| `/blog/[slug]` | `{title} \| Itqaan` | excerpt | – |
| `/help-center` | Help Center \| Itqaan | yes | – |
| `/help-center/[slug]` | `{title} \| Help Center \| Itqaan` | summary | – |
| `/faqs` | FAQs \| Itqaan | yes | FAQPage JSON-LD |
| `/contact` | Contact \| Itqaan | yes | – |

- **Not present:**
  - Open Graph or Twitter tags, OG images
  - Canonical URLs, `metadataBase`
  - `robots`, `sitemap`
  - Organization JSON-LD
  - App icons beyond `favicon.ico`
- **The homepage has two `<h1>` elements:** the Hero headline and `About.tsx`. This is an SEO note only; no change was made.

---

## 4. Content classification

### A. Dynamic content (records that admins add, edit, publish, delete)
| Content | Source today | Why dynamic |
|---|---|---|
| Service categories and services (with includes, benefits, process, FAQs) | `lib/services.ts` | Drives 13 pages, menus, home, sidebar; the wording is marked draft |
| Products and product features (with benefits, sectors, steps, FAQs) | `lib/products.ts` | All 3 are samples to be replaced; more will be added |
| Blog posts and blog categories | `lib/blog.ts` | Regular publishing; samples to be replaced |
| Help collections and help articles | `lib/help.ts` | Support content that changes with services |
| FAQ groups and FAQs | `lib/faqs.ts` | Frequently updated; also used on home |
| Company values | `lib/about.ts` | Small list, but editorial |
| Team members, milestones, statistics | `lib/about.ts` (empty) | Sections already exist and appear when data is added |
| Partners | `components/Partner.tsx` | Placeholder list needs replacing with real partners and logos |
| Media (images) | `public/images/*` | Covers, photos, logos uploaded by admins |

### B. Editable website settings (stable, single values)
**27 settings are recommended**, grouped below.

| Group | Settings | Source today |
|---|---|---|
| Company & contact (6) | company name, email, phone, address, map search text, social links (empty) | `SiteFooter.tsx`, `ContactMethods.tsx`, `ContactMap.tsx`, `Tobbar.tsx` |
| Hero (5) | eyebrow, headline, description, primary CTA (label and link), secondary CTA (label and link), hero image and alt (counted with description) | `Hero.tsx` constants |
| Homepage section intros (6) | Partners heading and sub-text, What We Do intro, About preview (eyebrow, heading, text, CTA, image, badges), Products intro, Blog intro, FAQs intro | `Partner.tsx`, `ServicesSection.tsx`, `About.tsx`, `components/home/*` |
| About page (4) | hero heading and intro and image, "Who we are" paragraphs, mission, vision | `app/about/page.tsx` |
| Services overview (1) | banner description, intro, 3 "why" points | `app/services/page.tsx` |
| Contact page (2) | intro (eyebrow, heading, text), "Start today" band | `ContactIntro.tsx`, `StartToday.tsx` |
| Footer (2) | description, copyright text | `SiteFooter.tsx` |
| SEO defaults (1) | site title template, default description, default OG image | `app/layout.tsx` (currently template text) |

Per-page SEO for the 8 static pages and the call-to-action band texts are handled as **Page settings** (see §10, `PageContent`).

### C. Static UI / code-controlled (keep in code)
- **Layouts, components, animations:** GSAP, Framer Motion, the hero atmosphere and weather widget, scroll reveal.
- **Design tokens and visual mappings:**
  - Brand colours.
  - `CATEGORY_STYLES` pill colours: map from category slug in code, or offer a fixed palette choice.
  - Product mock-ups (`AppMockup`, `FeatureSnippet`), sky backdrop, decorative dots and glows.
- **Navigation structure:**
  - Top-level links: Home, Services, Products, Resources, Contact.
  - Resources list, breadcrumb logic.
  - Recommended: **keep it in code** and keep the generated menus from Services and Products data. A `NavigationItem` table adds risk (broken links to routes that only code can create) for little value.
- **Interface wording:** form labels, button wording inside components ("See features", "Request a demo" in product sub-nav), section headings tied to layout ("What's included", "How it works", "On this page"), 404 page text, empty and search states.
- **Computed content:**
  - Related services: same category.
  - Other products: all others.
  - Home blog: newest 3.
  - Home FAQs: first per group.
  - Reading time, help search index.

---

## 5. Products & sub-products inventory
- **Products:** 3, all samples (§3.4).
- **Sub-products:** 0.
- **Product features:** 12 (4 per product).
- **Product FAQs:** 9.
- **Product categories:** 3 distinct free-text values, one per product (Education, Healthcare, Retail & Trade).
- **Statuses in use:** "New", "Coming soon".

## 6. Blog and other content inventory
| Content | Count | Status |
|---|---|---|
| Blog posts | 5 | Sample |
| Blog categories | 5 (Insight, Software, Cloud, Security, Business) | Fixed in a TypeScript type |
| Blog tags | 0 | Not implemented |
| Blog authors | 1 constant ("ITQAAN Team") | – |
| Help collections / articles | 6 / 16 | Draft |
| FAQ groups / FAQs | 5 / 21 (+24 service, +9 product) | Draft |
| Service categories / services | 4 / 13 | Draft wording |
| Company values | 4 | Existing |
| Team / milestones / stats | 0 / 0 / 0 | Empty |
| Partners | 8 | Placeholder |
| Testimonials / portfolio projects | 0 / 0 | Not implemented |

---

## 7. Available media assets (`web/public/`)
| File | Size | Used in | Notes |
|---|---|---|---|
| `images/hero/collaboration.jpg` | 2000×1333, 317 KB | `components/Hero.tsx` (hero photo) **and** `components/About.tsx` (home About image) | Stock photo; reused twice |
| `images/about/team.jpg` | 2000×1333, 312 KB | `app/about/page.tsx` hero | Stock photo |
| `images/blog/digital-transformation.jpg` | 1600×1067, 197 KB | `lib/blog.ts` post cover | Unsplash |
| `images/blog/web-hosting.jpg` | 1600×898, 321 KB | `lib/blog.ts` | Unsplash |
| `images/blog/cyber-security.jpg` | 1600×1068, 343 KB | `lib/blog.ts` | Unsplash |
| `images/blog/erp-systems.jpg` | 1600×1140, 189 KB | `lib/blog.ts` | Unsplash |
| `images/blog/business-email.jpg` | 1600×1067, 206 KB | `lib/blog.ts` | Unsplash |
| `file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg` | – | **Unused** | Next.js template leftovers |
| `app/favicon.ico` | – | Browser tab | Default favicon (Clarify if it is ITQAAN's) |

**Not found:** company logo file (the logo is text plus a CSS badge), product logos, product screenshots, service illustrations, team photos, partner logos, testimonial photos, Open Graph images.

All images are imported statically (`import x from "@/public/…"`), which gives Next.js automatic sizes and blur placeholders. Database-managed images will need another way to provide these (§13).

---

## 8. Content relationships

### Existing (in code)
| Relationship | How it exists today |
|---|---|
| ServiceCategory 1 → N Service | Nesting in `SERVICE_CATEGORIES` |
| Service 1 → N FAQ / include / benefit | Arrays inside each service |
| ServiceCategory 1 → N process step | `process` array (shared by all services in the category) |
| Product 1 → N feature / benefit / FAQ / sector | Arrays inside each product |
| Product → Service (related) | `service: { label, href }`, **a URL string, not a reference** |
| Product → steps | All products share one `ONBOARDING` constant |
| BlogPost → category | String from a fixed type (`Category`) |
| BlogPost → author | Embedded object; all posts use one constant |
| HelpCollection 1 → N HelpArticle | Nesting in `HELP_COLLECTIONS` |
| Popular articles → HelpArticle | `POPULAR` list of slugs |
| FaqGroup 1 → N FAQ | Nesting in `FAQ_GROUPS` |
| Menus, footer, home cards, About "What we do" → services/products | Generated from the data files |
| Related services, other products, related posts | Computed at render time |

### Proposed (do not exist yet)
- **Product → ProductCategory** as a table: only if categories need their own listing or filtering (**Clarify**). Otherwise, a text field is enough.
- **Product → SubProduct:** only if real products have modules (§3.5).
- **Product → Service:** a foreign key instead of an href string.
- **BlogPost → User (author)** and **BlogPost ↔ Tag:** tags only if wanted.
- **TeamMember → department:** a text field is enough; no department data exists.
- **Project → technologies:** only if a Portfolio is added.
- **Any record → Media:** covers, photos, logos, OG images.

---

## 9. Content Management Requirements Matrix

| Website Section | Content Fields | Content Type | Dashboard Module | Public Route | Database Entity |
|---|---|---|---|---|---|
| Service categories | slug, title, icon, summary, description, process steps, order | Dynamic | Services | `/services`, home, menus | `ServiceCategory` |
| Services | slug, title, icon, tagline, summary, intro, includes, benefits, order, status, SEO | Dynamic | Services | `/services/[slug]` | `Service` |
| Service FAQs | question, answer, order | Dynamic | Services (tab) | `/services/[slug]` | `Faq` (owner = service) |
| Products | slug, name, category, icon, accent, status label, tagline (2 parts), description, sectors, screen labels/stats, benefits, steps, related service, sample flag, order, status, SEO | Dynamic | Products | `/products`, `/products/[slug]`, home, menu, footer | `Product` |
| Product features | title, text, icon, snippet kind, order | Dynamic | Products (tab) | `/products/[slug]` | `ProductFeature` |
| Product FAQs | question, answer, order | Dynamic | Products (tab) | `/products/[slug]` | `Faq` (owner = product) |
| Blog posts | slug, title, excerpt, category, author, cover, cover alt, body blocks, featured, publish date, status, SEO | Dynamic | Blog | `/blog`, `/blog/[slug]`, home | `BlogPost` |
| Blog categories | slug, name, colour key, order | Dynamic | Blog (settings) | `/blog` pills | `BlogCategory` |
| Help collections | slug, title, description, icon, order | Dynamic | Help Center | `/help-center` | `HelpCollection` |
| Help articles | slug, title, summary, body blocks, popular flag, order, status, SEO | Dynamic | Help Center | `/help-center/[slug]` | `HelpArticle` |
| FAQ groups | slug, title, order | Dynamic | FAQs | `/faqs`, home | `FaqGroup` |
| FAQs | question, answer, group, order, status | Dynamic | FAQs | `/faqs`, home | `Faq` |
| Company values | title, text, icon, order | Dynamic | About | `/about` | `CompanyValue` |
| Team members | name, role, photo, order, visible | Dynamic | About | `/about` | `TeamMember` |
| Milestones | year, title, text, order | Dynamic | About | `/about` | `Milestone` |
| Statistics | value, label, order | Dynamic | About | `/about` | `CompanyStat` |
| Partners | name, detail, logo, website URL, order, visible | Dynamic | Partners | `/` | `Partner` |
| Media | file, alt text, width, height, blur data, uploader | Dynamic | Media Library | all | `Media` |
| Company & contact | name, email, phone, address, map query, social links | Setting | Website Settings | header, footer, contact, about | `SiteSetting` |
| Hero | eyebrow, headline, description, 2 CTAs, image | Setting | Website Settings → Home | `/` | `SiteSetting` |
| Home section intros | eyebrow, heading, highlight, text per section; About preview | Setting | Website Settings → Home | `/` | `PageContent` (page = home) |
| About page text | hero, who we are, mission, vision | Setting | Website Settings → About | `/about` | `PageContent` (page = about) |
| Services / Products / Blog / Help / FAQ / Contact page text | banner and intro text, CTA band text | Setting | Website Settings → Pages | each page | `PageContent` |
| Footer | description, copyright | Setting | Website Settings | all | `SiteSetting` |
| SEO (static pages) | title, description, OG image | Setting | SEO | 8 static pages | `PageContent` SEO fields |
| SEO (records) | SEO title, SEO description, OG image | Dynamic (fields) | Inside each module | detail pages | columns on `Service`, `Product`, `BlogPost`, `HelpArticle` |
| Navigation | top-level links, resources list | Static UI | – (code) | all | – |
| Portfolio, testimonials, tags | – | Not present | Deferred | – | – (proposed later) |

### Operations per module
| Module | Create | Read | Update | Delete | Publish | Unpublish | Archive | Reorder |
|---|---|---|---|---|---|---|---|---|
| Services (categories, services, FAQs) | ✓ | ✓ | ✓ | ✓ (soft) | ✓ | ✓ | ✓ | ✓ |
| Products (products, features, FAQs) | ✓ | ✓ | ✓ | ✓ (soft) | ✓ | ✓ | ✓ | ✓ |
| Blog (posts, categories) | ✓ | ✓ | ✓ | ✓ (soft) | ✓ (+ schedule) | ✓ | ✓ | categories |
| Help Center (collections, articles) | ✓ | ✓ | ✓ | ✓ (soft) | ✓ | ✓ | ✓ | ✓ |
| FAQs (groups, questions) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| About (values, team, milestones, stats) | ✓ | ✓ | ✓ | ✓ | visible flag | visible flag | – | ✓ |
| Partners | ✓ | ✓ | ✓ | ✓ | visible flag | visible flag | – | ✓ |
| Media Library | upload | ✓ | alt text | ✓ (only if unused) | – | – | – | – |
| Website Settings / Page Content / SEO | – | ✓ | ✓ | – | – | – | – | – |

Deleting a published record that has a public URL should default to **archive** (soft delete), so links do not break without warning.

---

## 10. Recommended database entities

**20 entities are recommended now**, each justified by existing content, plus **3 deferred**. Proposed only; no schema has been created.

**Common conventions:**
- **Every entity:** `id`, `createdAt`, `updatedAt`.
- **Publishable entities** also get:
  - `status` (DRAFT / PUBLISHED / ARCHIVED), `publishedAt`
  - `createdById` and `updatedById` → `User`
  - `sortOrder`
  - `slug`, unique per entity

| # | Entity | Key fields (beyond the common ones) | Justification |
|---|---|---|---|
| 1 | `User` | name, email (unique), passwordHash, role (ADMIN / EDITOR), isActive | Author and publisher references, dashboard login |
| 2 | `AuditLog` | userId, action, entity, entityId, changes (JSON) | Who changed what; supports safe publishing |
| 3 | `Media` | url/key, mimeType, width, height, altText, blurDataUrl, uploadedById | Replaces static image imports |
| 4 | `SiteSetting` | key (unique), value (JSON) | Contact, hero, footer, SEO defaults |
| 5 | `PageContent` | page (unique: home, about, services, products, blog, help, faqs, contact), content (JSON per page), seoTitle, seoDescription, ogImageId | Inline page text and per-page SEO for the 8 static pages |
| 6 | `ServiceCategory` | slug, title, icon (string name), summary, description, processSteps (JSON) | `SERVICE_CATEGORIES` |
| 7 | `Service` | categoryId, slug, title, icon, tagline, summary, intro (JSON), includes (JSON), benefits (JSON), seoTitle, seoDescription | 13 services |
| 8 | `Product` | slug, name, category (text), icon, accentColor, statusLabel, taglineLead, taglineRest, description, sectors (JSON), screen (JSON), benefits (JSON), steps (JSON), relatedServiceId → Service, isSample, seo fields, ogImageId | 3 products |
| 9 | `ProductFeature` | productId, title, text, icon, snippetKind, sortOrder | 12 features |
| 10 | `BlogCategory` | slug, name, colorKey | 5 categories |
| 11 | `BlogPost` | slug, title, excerpt, categoryId, authorId → User, coverId → Media, coverAlt, body (JSON blocks), isFeatured, seo fields | 5 posts |
| 12 | `HelpCollection` | slug, title, description, icon | 6 collections |
| 13 | `HelpArticle` | collectionId, slug, title, summary, body (JSON blocks), isPopular, seo fields | 16 articles; `POPULAR` becomes a flag |
| 14 | `FaqGroup` | slug, title | 5 groups |
| 15 | `Faq` | question, answer, groupId?, serviceId?, productId? (exactly one owner) | 21 + 24 + 9 FAQs in one table |
| 16 | `CompanyValue` | title, text, icon | 4 values |
| 17 | `TeamMember` | name, role, photoId → Media, isVisible | `TEAM` (empty; section exists) |
| 18 | `Milestone` | year, title, text | `MILESTONES` (empty; section exists) |
| 19 | `CompanyStat` | value, label | `STATS` (empty; section exists) |
| 20 | `Partner` | name, detail, logoId → Media, websiteUrl, isVisible | Partner section |

**Deferred: recommend only once real content exists (3 more):**
- `Testimonial` (name, role, company, quote, photoId, rating?, isVisible)
- `PortfolioProject` (+ `Technology` relation)
- `BlogTag` with `BlogPostTag`

**Icons** are not a table: they are stored as names on each record and checked against an allow-list in code (§13).

**Not recommended now:**
- `NavigationItem`: navigation is code-controlled (§4C).
- `ProductCategory` table: free text is enough for 3 products.
- `SubProduct`: none exist.

**JSON columns:** short ordered lists (includes, benefits, steps, sectors, screen) and article bodies stay JSON inside their parent row. They are always edited and shown with that parent and never queried alone. Article bodies keep the existing `Block` format (`p`, `h2`, `ul`, `ol`, `quote`), so `components/ArticleBody.tsx` keeps working and no raw HTML is stored.

## 11. Recommended Admin Dashboard modules
1. **Dashboard home:** drafts awaiting review, recently edited items.
2. **Services:** categories, services, service FAQs.
3. **Products:** products, features, product FAQs.
4. **Blog:** posts, categories (tags later).
5. **Help Center:** collections, articles, popular flag.
6. **FAQs:** groups and questions.
7. **About & Company:** values, team, milestones, statistics.
8. **Partners.**
9. **Media Library.**
10. **Website Settings & Pages:** contact, hero, home sections, page text, footer, SEO.
11. **Users & Audit log:** administration, not content.

Content modules (2–10): **10** counting Settings and SEO as one module each, or **9** if they are combined.

---

## 12. Missing content / needs clarification
1. **Architecture conflict:**
   - This brief: Prisma with the admin dashboard inside the Next.js app.
   - `docs/ITQAAN-System-Documentation.pdf` (3 Dec): a separate Node.js/Express API with an in-house admin panel.
   - The team must confirm which is current.
2. **Real products:** the 3 products are samples. Which products launch, and do any have modules or sub-products?
3. **Phone number:** only a placeholder exists (`+252 61 xxxxx`).
4. **Social media accounts:** none on the site.
5. **Partners/clients:** the real list, logos and permission to display them.
6. **Testimonials and portfolio:** do approved quotes and publishable projects exist?
7. **Team, history and statistics** for the About page (sections already built, currently hidden).
8. **Blog:** real authors (named staff or "ITQAAN Team"?), and whether tags are wanted.
9. **Privacy Policy and Terms & Conditions:** shown as text in the footer; the pages do not exist.
10. **Brand assets:** logo file, favicon and Open Graph image.
11. **Top bar:** removed in the latest commit (`998f42e`). Is the removal permanent?
12. **Footer Resources:** should it list Help Center (it currently lists About, FAQs, Blog)?
13. **Draft wording:** services, help articles and FAQs are marked draft in their file headers. Who approves the final copy?
14. **Product statuses:** are "New", "Coming soon" and "Available" the complete set?

## 13. Risks and implementation considerations
- **Icons:**
  - Data files store Lucide **components**, which a database cannot hold.
  - Store icon **names** (e.g. `"GraduationCap"`) and map them through a code allow-list.
  - Validate in the dashboard against the list of icons that exist (lucide 1.84; e.g. `FileBarChart` does not exist).
- **Images:**
  - Static imports give automatic width, height and blur placeholders.
  - Uploaded images need `width`, `height` and a stored blur placeholder in `Media`, plus the storage host allowed in `next.config.ts` `images.remotePatterns`.
- **Caching and builds:**
  - The app uses `cacheComponents: true` and `generateStaticParams`.
  - Database reads must be cached (`"use cache"` + `cacheTag`), and publishing must call `revalidateTag`/`revalidatePath`, or edits will not appear.
  - Dynamic routes need at least one published record at build time, or must handle an empty list.
- **Rich text:**
  - Bodies use a simple block format.
  - The dashboard editor must produce exactly those blocks; a full HTML editor would require sanitising and a new renderer.
- **Client-side search:**
  - `HelpSearch` builds its index from the imported data file.
  - With a database, it needs the index passed from the server, or server-side search.
- **Derived content must stay derived:** menus, footer columns, home sections, related items and the FAQ JSON-LD should be generated from database queries, not duplicated as settings.
- **Sample data:**
  - Sample products and posts are flagged in code.
  - The migration must import them as **DRAFT** or with the sample flag, never as published real content.
  - The public "Sample" badge logic (`components/products/SampleBadge.tsx`) depends on `isSample`.
- **Duplicated contact facts:** email and address appear in 4–6 files today; moving them to `SiteSetting` removes inconsistencies.
- **SEO gaps that a CMS will not fix by itself:**
  - Root metadata is the Next.js template ("Create Next App").
  - There is no `metadataBase`, OG, sitemap or robots.
  - The homepage has two `<h1>` elements.
- **Authorization:** every dashboard mutation needs role checks. Publishing and deleting should be limited to admins (or editors with publish rights).
- **Slugs:**
  - Changing the slug of a published item breaks links.
  - Lock slugs after publishing, or keep a redirect table (a later enhancement).
- **Concurrency:** two admins editing the same record need `updatedAt` checks to prevent silent overwrites.

## 14. Recommended implementation order
1. **Confirm the architecture** (§12.1) and the content owners.
2. **Foundation:**
   - Prisma setup, `User`, `AuditLog`, `Media`.
   - Admin authentication and layout.
   - Status workflow and the cache-revalidation helper.
3. **Website Settings & Page Content:** small, and removes the duplicated contact data immediately.
4. **Services:** largest data set; drives menus, home and sidebar.
5. **Products:** replace the samples as real products are confirmed.
6. **FAQs:** groups plus the shared `Faq` table, including service and product FAQs.
7. **Blog:** posts, categories, cover images, scheduling.
8. **Help Center:** collections, articles, server-provided search index.
9. **About & Partners:** values, team, milestones, stats, partner logos.
10. **SEO:** per-page and per-record fields, plus `metadataBase`, sitemap and robots (proposed).
11. **Migration:**
    - Write a one-time script that imports `lib/*.ts` into the database (icons as names, images into `Media`, samples as drafts).
    - Switch each page to database reads one module at a time.
    - Remove each data file only after its pages are verified.
12. **Deferred until content exists:** Testimonials, Portfolio, Blog tags, Sub-products.
