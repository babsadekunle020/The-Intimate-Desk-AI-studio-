import type { SiteConfig } from './contentLoader';

export interface PreloadImageSpec {
  href: string;
  media?: string;
}

export interface ArticleMetaSpec {
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  author?: string;
}

export interface SeoMetaOptions {
  title: string;
  description: string;
  path: string;
  canonicalPath?: string;
  ogImagePath: string;
  ogType?: 'website' | 'article';
  keywords?: string[];
  replaceDefaultKeywords?: boolean;
  ogLocale?: string;
  articleMeta?: ArticleMetaSpec;
  noindex?: boolean;
  preloadImage?: string;
  preloadImages?: PreloadImageSpec[];
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

const DEFAULT_KEYWORDS = [
  'The Intimate Desk',
  'intimacy education',
  'couples communication',
  'sexual literacy',
  'desire discrepancy',
  'relationship scripts',
  'adults 18+',
];

export function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function cleanSeoText(raw: string): string {
  return raw
    .replace(/^\[Placeholder[^\]]*\]\s*/i, '')
    .replace(/\s*\[Placeholder[^\]]*\]/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getActiveSocialUrls(social?: SiteConfig['social']): string[] {
  if (!social) return [];
  return [social.x, social.whatsapp, social.tiktok]
    .map((u) => (u ?? '').trim())
    .filter((u) => /^https?:\/\//i.test(u));
}

function extractXHandle(xUrl?: string): string {
  const trimmed = (xUrl ?? '').trim();
  const match = trimmed.match(/^https?:\/\/(?:www\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/?$/i);
  return match ? `@${match[1]}` : '';
}

export function buildSeoTitle(pageTitle: string, siteName: string): string {
  const clean = cleanSeoText(pageTitle);
  const full = clean.includes(siteName) ? clean : `${clean} – ${siteName}`;
  if (full.length <= 60) return full;

  const suffix = ` – ${siteName}`;
  const maxBase = Math.max(20, 60 - suffix.length);
  const base = clean.replace(new RegExp(`\\s*[–-]\\s*${siteName}$`), '').trim();
  const sliced = base.slice(0, maxBase).replace(/\s+\S*$/, '').trim();
  return `${sliced}${suffix}`;
}

export function buildSeoDescription(primary: string, contextSuffix?: string): string {
  let clean = cleanSeoText(primary);
  const fallback =
    contextSuffix ||
    'Explore calm, evidence-led guides, word-for-word scripts, and intimacy literacy for adults 18+ at The Intimate Desk.';

  if (clean.length < 120) {
    const joined = /[.!?]$/.test(clean) ? `${clean} ${fallback}` : `${clean}. ${fallback}`;
    clean = cleanSeoText(joined);
  }
  if (clean.length > 160) {
    clean = `${clean.slice(0, 157).replace(/\s+\S*$/, '').trim()}.`;
  }
  return clean;
}

export function buildCanonicalUrl(domain: string, pagePath: string): string {
  const cleanDomain = domain.replace(/\/+$/, '');
  if (pagePath === '/' || pagePath === '') return `${cleanDomain}/`;
  if (pagePath.endsWith('.html') || pagePath.endsWith('.xml')) return `${cleanDomain}${pagePath}`;
  return `${cleanDomain}${pagePath.startsWith('/') ? '' : '/'}${pagePath.replace(/\/+$/, '')}/`;
}

export function renderHead(site: SiteConfig, seo: SeoMetaOptions): string {
  const baseDomain = site.domain.replace(/\/+$/, '');
  const canonicalUrl = buildCanonicalUrl(baseDomain, seo.canonicalPath || seo.path);
  const ogImageUrl = `${baseDomain}${seo.ogImagePath}`;
  const ogImageType = seo.ogImagePath.endsWith('.svg')
    ? 'image/svg+xml'
    : seo.ogImagePath.endsWith('.webp')
      ? 'image/webp'
      : 'image/png';
  const xHandle = extractXHandle(site.social?.x);

  const safeTitle = escapeAttr(cleanSeoText(seo.title));
  const safeDescription = escapeAttr(
    seo.noindex ? cleanSeoText(seo.description) : buildSeoDescription(seo.description)
  );
  const keywordsList = seo.replaceDefaultKeywords
    ? Array.from(new Set(seo.keywords || []))
    : Array.from(new Set([...(seo.keywords || []), ...DEFAULT_KEYWORDS]));
  const safeKeywords = escapeAttr(keywordsList.join(', '));

  const robotsContent = seo.noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const articleTags =
    seo.ogType === 'article' && seo.articleMeta
      ? [
          seo.articleMeta.publishedTime
            ? `  <meta property="article:published_time" content="${escapeAttr(seo.articleMeta.publishedTime)}" />`
            : '',
          seo.articleMeta.modifiedTime
            ? `  <meta property="article:modified_time" content="${escapeAttr(seo.articleMeta.modifiedTime)}" />`
            : '',
          seo.articleMeta.section
            ? `  <meta property="article:section" content="${escapeAttr(seo.articleMeta.section)}" />`
            : '',
          `  <meta property="article:author" content="${escapeAttr(seo.articleMeta.author || site.name)}" />`,
        ]
          .filter(Boolean)
          .join('\n')
      : '';

  const twitterHandleTags = xHandle
    ? `\n  <meta name="twitter:site" content="${escapeAttr(xHandle)}" />\n  <meta name="twitter:creator" content="${escapeAttr(xHandle)}" />`
    : '';

  const preloadTags: string[] = [];
  if (seo.preloadImage) {
    preloadTags.push(
      `  <link rel="preload" as="image" href="${seo.preloadImage}" fetchpriority="high" />`
    );
  }
  if (seo.preloadImages) {
    for (const img of seo.preloadImages) {
      const mediaAttr = img.media ? ` media="${img.media}"` : '';
      preloadTags.push(
        `  <link rel="preload" as="image" href="${img.href}"${mediaAttr} fetchpriority="high" />`
      );
    }
  }
  const preloadBlock = preloadTags.length > 0 ? `\n${preloadTags.join('\n')}` : '';
  const jsonLdScript = seo.jsonLd
    ? `\n  <script type="application/ld+json">${JSON.stringify(seo.jsonLd)}</script>`
    : '';

  return `<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDescription}" />
  <meta name="keywords" content="${safeKeywords}" />
  <meta name="author" content="${escapeAttr(site.name)}" />
  <meta name="publisher" content="${escapeAttr(site.name)}" />
  <meta name="robots" content="${robotsContent}" />
  <meta name="theme-color" content="#080808" />
  <meta name="color-scheme" content="dark" />
  <meta name="format-detection" content="telephone=no" />
  <link rel="canonical" href="${canonicalUrl}" />
  <link rel="icon" type="image/png" href="/assets/aistudio/file_0000000059f8821082c2faae0f0e45df_ae472c56.png" />
  <link rel="apple-touch-icon" href="/assets/aistudio/file_0000000059f8821082c2faae0f0e45df_ae472c56.png" />
  <link rel="alternate" type="application/rss+xml" title="${escapeAttr(site.name)} Journal RSS Feed" href="${baseDomain}/rss.xml" />
  <link rel="sitemap" type="application/xml" title="Sitemap" href="${baseDomain}/sitemap.xml" />

  <meta property="og:locale" content="${escapeAttr(seo.ogLocale || 'en_GB')}" />
  <meta property="og:type" content="${seo.ogType || 'website'}" />
  <meta property="og:site_name" content="${escapeAttr(site.name)}" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDescription}" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:image" content="${ogImageUrl}" />
  <meta property="og:image:secure_url" content="${ogImageUrl}" />
  <meta property="og:image:type" content="${ogImageType}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${safeTitle}" />${articleTags ? `\n${articleTags}` : ''}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:url" content="${canonicalUrl}" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDescription}" />
  <meta name="twitter:image" content="${ogImageUrl}" />
  <meta name="twitter:image:alt" content="${safeTitle}" />${twitterHandleTags}${preloadBlock}
  <link rel="stylesheet" href="/src/styles/global.css" />${jsonLdScript}
  <!-- Cloudflare Web Analytics Placeholder: uncomment and add your token before launch
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "CF_WEB_ANALYTICS_TOKEN_PLACEHOLDER"}'></script>
  -->
</head>`;
}

export function buildBreadcrumbJsonLd(
  domain: string,
  items: Array<{ name: string; path: string }>
): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(domain, item.path),
    })),
  };
}
