import type { SiteDataBundle } from '../contentLoader';
import { buildCanonicalUrl } from '../seo';

function getSitemapPriority(routePath: string): { changefreq: string; priority: string } {
  if (routePath === '/') return { changefreq: 'weekly', priority: '1.0' };
  if (['/guides/', '/topics/', '/journal/', '/scripts/', '/free-guide/'].includes(routePath)) {
    return { changefreq: 'weekly', priority: '0.9' };
  }
  if (routePath.startsWith('/journal/') || routePath.startsWith('/guides/') || routePath.startsWith('/topics/') || routePath.startsWith('/scripts/')) {
    return { changefreq: 'monthly', priority: '0.8' };
  }
  if (['/about/', '/newsletter/', '/contact/', '/waiting-list/'].includes(routePath)) {
    return { changefreq: 'monthly', priority: '0.7' };
  }
  return { changefreq: 'yearly', priority: '0.4' };
}

export function renderSitemapXml(data: SiteDataBundle, paths: string[]): string {
  const buildDate = new Date().toISOString().split('T')[0];
  const placeholderArticlePaths = new Set(
    data.articles
      .filter((a) => /\[Placeholder/i.test(`${a.title} ${a.bodyMarkdown}`))
      .map((a) => `/journal/${a.slug}/`)
  );
  const placeholderGuidePaths = new Set(
    data.guides
      .filter((g) => g.draft || /\[Placeholder/i.test(JSON.stringify(g)))
      .map((g) => `/guides/${g.slug}/`)
  );
  const hasPublishedArticles = data.articles.some(
    (a) => !/\[Placeholder/i.test(`${a.title} ${a.bodyMarkdown}`)
  );
  const filtered = paths.filter(
    (p) =>
      !p.startsWith('/18') &&
      !p.startsWith('/members') &&
      !p.startsWith('/practitioners') &&
      !placeholderArticlePaths.has(p) &&
      !placeholderGuidePaths.has(p) &&
      (hasPublishedArticles || p !== '/journal/') &&
      p !== '/404.html' &&
      p !== '/free-guide/thank-you/' &&
      p !== '/africa/free-guide/thank-you/' &&
      p !== '/us/free-guide/thank-you/' &&
      p !== '/newsletter-thanks/' &&
      p !== '/waitlist-thanks/' &&
      p !== '/guide/' &&
      p !== '/us/guide/' &&
      p !== '/journal/page/1/'
  );

  const unique = Array.from(new Set(filtered));
  const urlsXml = unique
    .map((p) => {
      const { changefreq, priority } = getSitemapPriority(p);
      return `  <url>
    <loc>${buildCanonicalUrl(data.site.domain, p)}</loc>
    <lastmod>${buildDate}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;
}

export function renderRobotsTxt(domain: string): string {
  const cleanDomain = domain.replace(/\/+$/, '');
  return `User-agent: *
Allow: /

# Reserved paths (noindex pages remain crawlable so search engines read meta/X-Robots-Tag noindex)
Disallow: /18/
Disallow: /members/
Disallow: /practitioners/

# Noindex enforcement is also applied via X-Robots-Tag in _headers
Sitemap: ${cleanDomain}/sitemap.xml
`;
}

export function renderRssXml(data: SiteDataBundle): string {
  const { site, articles } = data;
  const baseDomain = site.domain.replace(/\/+$/, '');
  const publishedArticles = articles.filter((a) => !/\[Placeholder/i.test(`${a.title} ${a.bodyMarkdown}`));
  const itemsXml = publishedArticles
    .map((a) => {
      const link = buildCanonicalUrl(site.domain, `/journal/${a.slug}/`);
      return `    <item>
      <title><![CDATA[${a.title}]]></title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${new Date(a.publishedDate).toUTCString()}</pubDate>
      <description><![CDATA[${a.description}]]></description>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${site.name} Journal</title>
    <link>${buildCanonicalUrl(site.domain, '/journal/')}</link>
    <atom:link href="${baseDomain}/rss.xml" rel="self" type="application/rss+xml" />
    <description>${site.tagline}</description>
    <language>en-gb</language>
${itemsXml}
  </channel>
</rss>
`;
}
