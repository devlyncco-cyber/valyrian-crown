# SEO Keyword Map and Search Setup

## Page-to-keyword map

These are intent-based themes derived from the existing ValyrianCrown catalog and copy, not search-volume claims. Use them naturally in page copy, titles, headings, and image descriptions; do not repeat lists of keywords on-page.

| Page | Primary intent | Secondary and long-tail themes |
| --- | --- | --- |
| `/` | Fashion caps in Ghana | Ghana streetwear headwear; curated caps delivered across Ghana; ValyrianCrown |
| `/shop` | Shop fashion caps in Ghana | Browse streetwear caps; distinctive everyday caps; buy caps online in Ghana |
| `/product/:slug` | Product-specific purchase intent | Product name + cap; product name + Ghana; color/material/style terms only when present in product data |
| `/about` | Brand discovery | Ghana fashion headwear brand; curated streetwear caps; ValyrianCrown story |
| `/contact` | Customer support and purchase assistance | ValyrianCrown WhatsApp orders; cap availability; cap delivery across Ghana |
| `/cart` | Transaction support | Excluded from indexing; no acquisition keyword target |

### Intent groupings

- **Primary/commercial:** shop caps in Ghana; fashion caps Ghana; streetwear caps Ghana.
- **Transactional:** buy caps online in Ghana; order caps via WhatsApp; product-name searches. Keep claims consistent with the site's actual WhatsApp checkout.
- **Long-tail:** product name plus the actual color, fit, or material stated in its catalog record.
- **Local:** cap delivery in Accra; cap delivery across Ghana. The site mentions an Accra delivery hub and nationwide delivery, but does not publish a verified street address or storefront.
- **Informational:** existing About content answers brand/story questions. No editorial blog currently exists; avoid creating thin keyword pages.

### Genuine content opportunities

Consider adding a practical cap-fit and care guide, a clearly explained Ghana delivery/ordering FAQ, and collection landing pages only if the catalog and inventory support distinct collections with useful original copy. A future editorial page should answer real sizing, care, material, or ordering questions—not be created solely to target keywords.

## Google Search Console

1. Confirm that `https://valyriancrown.com` is the production canonical domain. Set `VITE_SITE_URL` to that exact origin in the Vercel production environment if it differs.
2. Add a **Domain property** in Google Search Console and verify it using the DNS TXT record Google supplies. Do not copy a made-up verification token into the project.
3. Submit `https://valyriancrown.com/sitemap.xml` under **Sitemaps**.
4. Use **URL Inspection** on the homepage, `/shop`, and representative published product pages. Request indexing after deployment if Google reports that the page is crawlable and canonical.
5. Review indexing, crawled-page, sitemap, and Core Web Vitals reports periodically. Query/filter variants of `/shop` and `/cart` are intentionally not indexable.

The static sitemap is rebuilt on every production build. With valid Supabase public API configuration, the generator queries the currently published product catalog and records product `updated_at` values. Newly published products therefore enter the sitemap on the next deployment/build; the current client-only admin has no server-side sitemap-publish hook.

## Bing Webmaster Tools

1. Add the confirmed production property. Importing the verified Google Search Console property is the simplest option; DNS verification is also available.
2. Submit `https://valyriancrown.com/sitemap.xml` and inspect representative public URLs.
3. IndexNow notifications are not wired into the current client-only admin publishing flow. Add them only with a server-side publish hook and a securely hosted IndexNow key file; do not expose credentials or send notifications from the browser.

## Analytics and local presence

- No GA4 measurement ID is present. `VITE_GA4_MEASUREMENT_ID` is documented as an optional deployment variable, but tracking should not be enabled until the site's consent and privacy requirements are addressed. No tracking script is added by default.
- Claim or verify the real Google Business Profile if the business is eligible, then use its exact public name, service-area configuration, phone, and website consistently. Do not publish a residential address or invent an address, reviews, or opening hours.
- The Contact page currently says the business delivers across Accra and Ghana. Add a verified public service-area statement or legitimate business address only after the owner confirms the details.
