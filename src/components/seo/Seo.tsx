import React, { useEffect } from 'react';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

interface SeoProps {
  title: string;
  description: string;
  canonicalPath?: string;
  keywords?: string[];
  image?: string;
  noindex?: boolean;
  breadcrumbs?: BreadcrumbItem[];
  structuredData?: Record<string, unknown>[];
  includeSiteSchema?: boolean;
}

const siteUrl = (import.meta.env.VITE_SITE_URL || 'https://valyriancrown.com').replace(/\/+$/, '');
const defaultImage = `${siteUrl}/images/brand/logo-dark.png`;

export const getSeoSiteUrl = () => siteUrl;

const setMeta = (attribute: 'name' | 'property', key: string, content: string) => {
  const selector = `meta[${attribute}="${key}"]`;
  const existing = document.head.querySelector<HTMLMetaElement>(selector);
  const meta = existing || document.createElement('meta');

  meta.setAttribute(attribute, key);
  meta.content = content;

  if (!existing) document.head.appendChild(meta);
};

const normalizePath = (path: string) => {
  const normalized = `/${path}`.replace(/\/{2,}/g, '/').replace(/\/+$/, '');
  return normalized || '/';
};

export const Seo: React.FC<SeoProps> = ({
  title,
  description,
  canonicalPath,
  keywords = [],
  image = defaultImage,
  noindex = false,
  breadcrumbs,
  structuredData = [],
  includeSiteSchema = false,
}) => {
  const path = normalizePath(canonicalPath || window.location.pathname);
  const canonicalUrl = `${siteUrl}${path}`;
  const imageUrl = image.startsWith('http') ? image : `${siteUrl}${image.startsWith('/') ? '' : '/'}${image}`;
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description,
      isPartOf: { '@id': `${siteUrl}/#website` },
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: 'ValyrianCrown',
      inLanguage: 'en-GH',
    },
  ];

  if (breadcrumbs && breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: item.url.startsWith('http') ? item.url : `${siteUrl}${normalizePath(item.url)}`,
      })),
    });
  }

  if (includeSiteSchema) {
    graph.push({
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'ValyrianCrown',
      url: `${siteUrl}/`,
      logo: `${siteUrl}/images/brand/logo-dark.png`,
      sameAs: ['https://instagram.com/valyriancrown._'],
    });
    graph[1].publisher = { '@id': `${siteUrl}/#organization` };
  }

  graph.push(...structuredData);
  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');

  useEffect(() => {
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'keywords', keywords.join(', '));
    setMeta('name', 'robots', noindex ? 'noindex,follow' : 'index,follow');
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', 'ValyrianCrown');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:image', imageUrl);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', imageUrl);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    let schema = document.head.querySelector<HTMLScriptElement>('#seo-jsonld');
    if (!schema) {
      schema = document.createElement('script');
      schema.id = 'seo-jsonld';
      schema.type = 'application/ld+json';
      document.head.appendChild(schema);
    }
    schema.textContent = jsonLd;
  }, [title, description, keywords, noindex, canonicalUrl, imageUrl, jsonLd]);

  return null;
};
