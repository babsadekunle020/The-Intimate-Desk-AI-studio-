import type { ArticleItem, SiteDataBundle } from '../contentLoader';
import { renderArticleMarkdown } from '../markdownBlocks';
import { renderFooter } from '../partials/footer';
import { renderBeehiivForm } from '../partials/forms';
import { renderHeader } from '../partials/header';
import { arrowUpRightSvg, BRAND_LOGO_PATH } from '../partials/icons';
import {
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildSeoDescription,
  buildSeoTitle,
  cleanSeoText,
  renderHead,
} from '../seo';

export const JOURNAL_PAGE_SIZE = 6;

export function renderJournalIndexPage(data: SiteDataBundle, pageNum = 1): string {
  const { site, forms, pillars, articles } = data;
  const publishedArticles = articles.filter((a) => !/\[Placeholder/i.test(`${a.title} ${a.bodyMarkdown}`));
  const totalPages = Math.max(1, Math.ceil(publishedArticles.length / JOURNAL_PAGE_SIZE));
  const safePage = Math.min(Math.max(1, pageNum), totalPages);
  const start = (safePage - 1) * JOURNAL_PAGE_SIZE;
  const pageArticles = publishedArticles.slice(start, start + JOURNAL_PAGE_SIZE);
  const pagePath = safePage === 1 ? '/journal/' : `/journal/page/${safePage}/`;

  const baseUrl = site.domain.replace(/\/+$/, '');
  const journalDesc = buildSeoDescription(
    'Evidence-led articles on desire discrepancy, emotional repair, sexual literacy, and couples communication for adults 18+ at The Intimate Desk.'
  );
  const head = renderHead(site, {
    title:
      safePage === 1
        ? buildSeoTitle('The Journal – Intimacy Essays & Guides', site.name)
        : buildSeoTitle(`The Journal (Page ${safePage})`, site.name),
    description: journalDesc,
    path: pagePath,
    canonicalPath: safePage === 1 ? '/journal/' : pagePath,
    noindex: publishedArticles.length === 0 || (safePage === 1 && pagePath !== '/journal/'),
    ogImagePath: '/og/journal.png',
    keywords: ['intimacy articles', 'desire mismatch essays', 'conflict repair for couples'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: `The Journal – ${site.name}`,
          description: journalDesc,
          url: buildCanonicalUrl(site.domain, pagePath),
          inLanguage: 'en-GB',
          isPartOf: { '@id': `${baseUrl}/#website` },
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'Journal', path: '/journal/' },
        ]),
      ],
    },
  });

  const filterButtons = [
    `<button type="button" class="filter-btn" data-filter-pillar="all" aria-pressed="true">All workflows</button>`,
    ...pillars.map(
      (p) =>
        `<button type="button" class="filter-btn" data-filter-pillar="${p.slug}" aria-pressed="false">${p.name}</button>`
    ),
  ].join('');

  const cardsHtml =
    pageArticles.length > 0
      ? pageArticles
          .map(
            (article) => `
      <article class="article-card" data-article-pillar="${article.pillar}">
        <div>
          <div class="article-card__meta">
            <span>${article.pillarName}</span>
            <span aria-hidden="true">&middot;</span>
            <span>Gap ${String(article.gapNumber).padStart(2, '0')}</span>
            <span aria-hidden="true">&middot;</span>
            <span>${article.readingTime}</span>
          </div>
          <h2 class="article-card__title">${article.title}</h2>
          <p class="article-card__excerpt">${article.description}</p>
        </div>
        <a class="article-card__read" href="/journal/${article.slug}/">
          <span>Read article</span>
          <span class="topic-tile__arrow">${arrowUpRightSvg}</span>
        </a>
      </article>`
          )
          .join('')
      : `<div class="guide-card" style="grid-column: 1 / -1;">
        <h2 style="font-size: 1.45rem;">First essays arriving soon.</h2>
        <p style="margin: 0.5rem 0 0; color: var(--text-muted-dark); max-width: 56ch;">In the meantime, download our free practical guide or join The Desk Brief for Sunday scripts.</p>
        <div style="margin-top: 1.25rem; display: flex; flex-wrap: wrap; gap: 0.85rem;">
          <a class="pill-cta pill-cta--compact" href="/free-guide/"><span>Get the free guide</span><span class="pill-cta__circle">${arrowUpRightSvg}</span></a>
          <a class="ghost-cta" href="/newsletter/"><span>Join The Desk Brief</span><span class="ghost-cta__circle">${arrowUpRightSvg}</span></a>
        </div>
      </div>`;

  const prevLink =
    safePage > 1
      ? `<a class="ghost-cta" href="${safePage === 2 ? '/journal/' : `/journal/page/${safePage - 1}/`}"><span>Previous</span></a>`
      : '<span></span>';
  const nextLink =
    safePage < totalPages
      ? `<a class="ghost-cta" href="/journal/page/${safePage + 1}/"><span>Next</span></a>`
      : '<span></span>';

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/journal/')}

  <main id="main-content">
    <section class="inner-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span>Journal</span>
        </nav>
        <h1 class="inner-hero__title">The Journal.</h1>
        <p class="inner-hero__lead">Long-form essays, scripts, and myth-busting guides built for calm reading on any screen.</p>

        <div class="filter-bar" role="group" aria-label="Filter articles by workflow">
          ${filterButtons}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="journal-grid" style="margin-top: 0;">
          ${cardsHtml}
        </div>

        <nav class="pagination-bar" aria-label="Journal pagination">
          ${prevLink}
          <span>Page ${safePage} of ${totalPages}</span>
          ${nextLink}
        </nav>
      </div>
    </section>
  </main>

  ${renderFooter(site, forms)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}

export function renderArticleDetailPage(data: SiteDataBundle, article: ArticleItem): string {
  const { site, guides, articles, scripts, forms } = data;
  const pagePath = `/journal/${article.slug}/`;
  const canonicalUrl = buildCanonicalUrl(site.domain, pagePath);

  const { html: bodyHtml, toc } = renderArticleMarkdown(article.bodyMarkdown, scripts, article.sources);

  const matchingGuide = guides.find((g) => g.slug === article.relatedGuide) || guides[0];
  const relatedArticles = articles
    .filter((a) => a.slug !== article.slug)
    .sort((a, b) => {
      const aGap = a.gapNumber === article.gapNumber ? 2 : a.pillar === article.pillar ? 1 : 0;
      const bGap = b.gapNumber === article.gapNumber ? 2 : b.pillar === article.pillar ? 1 : 0;
      return bGap - aGap;
    })
    .slice(0, 3);

  const baseUrl = site.domain.replace(/\/+$/, '');
  const articleLd: Record<string, unknown> = {
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    image: `${baseUrl}/og/journal-${article.slug}.png`,
    inLanguage: 'en-GB',
    datePublished: article.publishedDate,
    dateModified: article.updatedDate || article.publishedDate,
    mainEntityOfPage: canonicalUrl,
    isPartOf: { '@id': `${baseUrl}/#website` },
    publisher: {
      '@type': 'Organization',
      name: site.name,
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}${BRAND_LOGO_PATH}`,
        width: 1254,
        height: 1254,
      },
    },
  };
  if (article.reviewerName) {
    articleLd.reviewedBy = {
      '@type': 'Person',
      name: article.reviewerName,
    };
  }

  const cleanArticleTitle = cleanSeoText(article.title);
  articleLd.headline = cleanArticleTitle;
  articleLd.articleSection = article.pillarName;
  articleLd.author = { '@type': 'Organization', name: site.name };

  const isPlaceholderArticle = /\[Placeholder/i.test(`${article.title} ${article.bodyMarkdown}`);
  const head = renderHead(site, {
    title: buildSeoTitle(cleanArticleTitle, site.name),
    description: buildSeoDescription(
      article.description,
      `Read calmly in ${article.readingTime} inside ${article.pillarName} at The Intimate Desk.`
    ),
    path: pagePath,
    ogImagePath: `/og/journal-${article.slug}.png`,
    ogType: 'article',
    noindex: isPlaceholderArticle,
    keywords: [article.pillarName, cleanArticleTitle, 'adults 18+ intimacy education'],
    articleMeta: {
      publishedTime: article.publishedDate,
      modifiedTime: article.updatedDate || article.publishedDate,
      section: article.pillarName,
      author: site.name,
    },
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        articleLd,
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'Journal', path: '/journal/' },
          { name: article.title, path: pagePath },
        ]),
      ],
    },
  });

  const tocHtml =
    toc.length > 0
      ? `
      <aside class="toc-box" aria-label="Table of contents">
        <div class="toc-box__label">In this article</div>
        <ul>
          ${toc.map((h) => `<li><a href="#${h.id}">${h.text}</a></li>`).join('')}
        </ul>
      </aside>`
      : '<div></div>';

  const takeawaysHtml =
    article.keyTakeaways.length > 0
      ? `
      <section class="takeaways-box" aria-label="Key takeaways">
        <h2>Key takeaways</h2>
        <ul>${article.keyTakeaways.map((item) => `<li>${item}</li>`).join('')}</ul>
      </section>`
      : '';

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${article.title} — ${canonicalUrl}`)}`;

  const relatedHtml = relatedArticles
    .map(
      (rel) => `
      <article class="article-card">
        <div>
          <div class="article-card__meta"><span>${rel.pillarName}</span><span>&middot;</span><span>${rel.readingTime}</span></div>
          <h3 class="article-card__title">${rel.title}</h3>
          <p class="article-card__excerpt">${rel.description}</p>
        </div>
        <a class="article-card__read" href="/journal/${rel.slug}/">
          <span>Read</span>
          <span class="topic-tile__arrow">${arrowUpRightSvg}</span>
        </a>
      </article>`
    )
    .join('');

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="scroll-progress" aria-hidden="true" data-scroll-progress></div>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/journal/')}

  <main id="main-content">
    <article class="reading-surface">
      <div class="container">
        <nav class="breadcrumbs breadcrumbs--ivory" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span>
          <a href="/journal/">Journal</a><span aria-hidden="true">/</span>
          <a href="/topics/${article.pillar}/">${article.pillarName}</a>
        </nav>

        <header class="article-header">
          <span class="eyebrow-pill eyebrow-pill--ivory" style="margin-top:1.15rem;">${article.pillarName}</span>
          <h1 class="article-header__title">${article.title}</h1>
          <div class="article-meta-row">
            <span>${article.readingTime}</span>
            <span aria-hidden="true">&middot;</span>
            <span>Updated ${article.updatedDate || article.publishedDate}</span>
            <span aria-hidden="true">&middot;</span>
            <span>${article.reviewerName ? `Reviewed by ${article.reviewerName}${article.reviewerCredentials ? `, ${article.reviewerCredentials}` : ''}` : 'Review pending'}</span>
          </div>
        </header>

        <div class="article-layout">
          ${tocHtml}

          <div class="prose-ivory">
            ${takeawaysHtml}
            ${bodyHtml}

            <div class="share-bar" aria-label="Share this article">
              <span style="font-size:0.86rem; font-weight:700; color:var(--text-on-ivory);">Share privately:</span>
              <a class="copy-btn copy-btn--ivory" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
              <button type="button" class="copy-btn copy-btn--ivory" data-copy-text="__URL__">Copy clean link</button>
            </div>
          </div>
        </div>
      </div>
    </article>

    ${
      matchingGuide
        ? `
    <section class="section" style="padding-bottom: 0;">
      <div class="container">
        <div class="guide-card" style="flex-direction: row; flex-wrap: wrap; align-items: center;">
          <div style="max-width: 60ch;">
            <span class="eyebrow-pill">Matching Guide</span>
            <h2 style="margin-top: 0.9rem; font-size: 1.75rem;">${matchingGuide.title}</h2>
            <p style="margin: 0.55rem 0 0; color: var(--text-muted-dark);">${matchingGuide.subtitle}</p>
          </div>
          <a class="pill-cta" href="${matchingGuide.priceAmount === 0 ? '/free-guide/' : `/guides/${matchingGuide.slug}/`}">
            <span>${matchingGuide.priceAmount === 0 ? 'Get the free guide' : `Explore (${matchingGuide.priceDisplay})`}</span>
            <span class="pill-cta__circle">${arrowUpRightSvg}</span>
          </a>
        </div>
      </div>
    </section>`
        : ''
    }

    <section class="section">
      <div class="container">
        <span class="eyebrow-pill">Continue Reading</span>
        <h2 class="section-heading">Related articles.</h2>
        <div class="journal-grid">${relatedHtml}</div>
      </div>
    </section>

    <section class="section" style="padding-top: 0;">
      <div class="container">
        <div class="newsletter-band">
          <div>
            <span class="eyebrow-pill eyebrow-pill--ivory">Weekly Dispatch</span>
            <h2 style="margin-top: 1rem;">The Desk Brief. One idea, one script, every week.</h2>
          </div>
          <div>
            ${renderBeehiivForm({
              formKey: 'deskBriefNewsletter',
              apiForm: 'newsletter',
              formsConfig: forms,
              buttonLabel: 'Subscribe',
              placeholder: 'Your email address',
              variant: 'light',
            })}
          </div>
        </div>
      </div>
    </section>
  </main>

  ${renderFooter(site, forms)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}
