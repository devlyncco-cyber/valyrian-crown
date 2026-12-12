import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const excludedPublicPaths = new Set(['/cart']);

const readPublicRoutes = async () => {
  const source = await readFile(resolve(root, 'src/routes/index.tsx'), 'utf8');
  const storefront = source.match(/<Route element=\{<CustomerLayout \/>}>([\s\S]*?)<\/Route>/)?.[1];
  if (!storefront) throw new Error('Unable to discover storefront routes for sitemap.');

  return [...storefront.matchAll(/<Route\s+path="([^"]+)"\s+element=/g)]
    .map((match) => match[1])
    .filter((path) => path !== '*' && !path.includes(':') && !excludedPublicPaths.has(path));
};

const readLocalEnvironment = async () => {
  try {
    const contents = await readFile(resolve(root, '.env'), 'utf8');
    for (const line of contents.split(/\r?\n/)) {
      const match = line.match(/^\s*(VITE_SITE_URL|VITE_SUPABASE_URL|VITE_SUPABASE_ANON_KEY)\s*=\s*(.*?)\s*$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
      }
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
};

const readSeedProducts = async () => {
  const source = await readFile(resolve(root, 'src/data/initialProducts.ts'), 'utf8');
  const products = [];

  for (const match of source.matchAll(/^[ \t]{2}\{\n([\s\S]*?^[ \t]{2}\},?)/gm)) {
    const block = match[1];
    const slug = block.match(/^\s{4}slug:\s*'([^']+)'/m)?.[1];
    const published = block.match(/^\s{4}is_published:\s*(true|false)/m)?.[1] === 'true';
    const updatedAt = block.match(/^\s{4}updated_at:\s*'([^']+)'/m)?.[1];
    if (slug && published) products.push({ slug, updatedAt });
  }

  return products;
};

const readPublishedProducts = async (seedProducts) => {
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey || /your-project-id|your-anon-key/i.test(`${supabaseUrl} ${anonKey}`)) {
    return seedProducts;
  }

  const endpoint = new URL('/rest/v1/products', supabaseUrl);
  endpoint.searchParams.set('select', 'slug,updated_at');
  endpoint.searchParams.set('is_published', 'eq.true');
  endpoint.searchParams.set('order', 'slug.asc');

  const products = [];
  const pageSize = 1000;
  for (let offset = 0; ; offset += pageSize) {
    const response = await fetch(endpoint, {
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        Range: `${offset}-${offset + pageSize - 1}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Unable to retrieve published products for sitemap (HTTP ${response.status}).`);
    }

    const page = await response.json();
    products.push(...page);
    if (page.length < pageSize) break;
  }

  return products
    .filter((product) => typeof product.slug === 'string' && product.slug.length > 0)
    .map((product) => ({ slug: product.slug, updatedAt: product.updated_at }));
};

const escapeXml = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');

const validLastModified = (value) => {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

await readLocalEnvironment();
const siteUrl = (process.env.VITE_SITE_URL || 'https://valyriancrown.com').replace(/\/+$/, '');
const seedProducts = await readSeedProducts();
const products = await readPublishedProducts(seedProducts);
const publicPaths = await readPublicRoutes();
const urls = [
  ...publicPaths.map((path) => ({ loc: `${siteUrl}${path}` })),
  ...products.map((product) => ({
    loc: `${siteUrl}/product/${encodeURIComponent(product.slug)}`,
    lastmod: validLastModified(product.updatedAt),
  })),
];
const uniqueUrls = [...new Map(urls.map((url) => [url.loc, url])).values()];

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...uniqueUrls.map(({ loc, lastmod }) => [
    '  <url>',
    `    <loc>${escapeXml(loc)}</loc>`,
    ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
    '  </url>',
  ].join('\n')),
  '</urlset>',
  '',
].join('\n');

await writeFile(resolve(root, 'public/sitemap.xml'), xml, 'utf8');
console.log(`Generated sitemap with ${uniqueUrls.length} public URLs.`);
