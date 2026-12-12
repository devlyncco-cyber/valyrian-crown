# ValyrianCrown SEO Audit

**Audit date:** 2026-12-12  
**Scope:** Repository-level review of public routes, metadata, crawl directives, sitemap, page structure, assets, and deployment configuration.

## Existing implementation

- **Frontend:** React 18, TypeScript, Vite, and React Router 6 single-page application.
- **Backend/data:** Supabase (PostgreSQL, Auth, Storage) with local demo-mode product and settings data.
- **Public routes:** `/`, `/shop`, `/product/:slug`, `/about`, `/contact`, and `/cart`.
- **Administrative routes:** `/admin/login`, `/admin/signup`, `/admin/setup`, and authenticated `/admin/*` pages.
- **Deployment:** Vercel SPA rewrite to `index.html`; static assets are served from `public/`.
- **Existing SEO:** Shared title, description, keywords, and social metadata in `index.html`; static `public/robots.txt` and `public/sitemap.xml`. No route-specific metadata or structured data was present.

## Findings before implementation

### Critical technical gaps

1. All routes inherit one title, description, and social card. Product and informational pages do not have unique metadata or canonicals.
2. The SPA fallback serves the same HTML shell for all routes. Search engines need to render JavaScript to see route and product content; metadata is also unavailable until the application runs.
3. The sitemap listed only the home, shop, about, and contact routes. It omitted public product URLs and had no `lastmod` values or generation process.
4. `/cart` and admin authentication routes had no `noindex` directives. Admin crawl blocking alone is not protection against indexing or unauthorized access.
5. `/shop` accepts search, category, and sort query parameters. They can create many URL variants and do not have explicit indexing/canonical behavior.
6. There were no Organization, WebSite, WebPage, Breadcrumb, or Product JSON-LD nodes.

### On-page/content findings

- Existing content describes curated fashion caps, Ghana-wide delivery, and WhatsApp ordering. The homepage, shop, about, contact, and product templates each have a visible H1.
- Product and editorial image assets are available locally. Product data has descriptive alt text for many catalog images, while some About-page images use generic alt text.
- Search/filter controls and navigation provide basic internal discovery. Individual products are linked from the catalog and related-product sections.
- No confirmed street address, verified Google Business Profile, or independently validated local business location is available. The Contact page describes an Accra delivery hub; this does not establish a public street address.
- Product prices, descriptions, stock status, currency, and image information are represented in the existing product model; schema should use those values only.

### Indexing, performance, and quality checks

- Existing `robots.txt` allows the site and blocks `/admin/`; it references the existing sitemap. Robots directives do not enforce route authorization.
- Existing sitemap and robots host use `https://valyriancrown.com`; that is the repository's configured public domain but should be confirmed against the production deployment before Search Console configuration.
- Image dimensions are often established by CSS aspect-ratio containers rather than intrinsic width/height attributes. Some gallery images are lazy-loaded; the home hero and several other images are not explicitly prioritized or lazy-loaded.
- Responsive layouts and responsive Tailwind classes are present. This repository inspection does not establish actual mobile usability, Core Web Vitals, production HTTP status behavior, or broken links.
- No GA4 measurement ID or search-engine verification token is configured in the project. These must be supplied by the site owner, not invented.

## Recommended implementation scope

- Add a reusable route-aware metadata and JSON-LD utility, with page-specific metadata for public pages and `noindex` behavior for cart, filtered shop URLs, and administration.
- Establish normalized canonical URLs and social cards, improve factual image alt text, and add suitable Organization, WebSite, WebPage, BreadcrumbList, and Product schema.
- Generate a standards-compliant sitemap during builds from public static routes and published products where the configured Supabase project permits a public catalog query. Exclude private and parameterized URLs.
- Preserve the existing SPA, visual design, product model, and authentication flow.

## Not measurable from this repository

Production crawlability, live route status codes, Lighthouse/Core Web Vitals field data, search rankings, Search Console/Bing ownership, GA4 operation, external broken links, and Rich Results eligibility require deployment access or owner-provided accounts. Do not interpret implementation as a ranking or indexing guarantee.
