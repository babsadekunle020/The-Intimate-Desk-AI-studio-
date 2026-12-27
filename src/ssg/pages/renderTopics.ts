import type { Pillar, SiteDataBundle } from '../contentLoader';
import { renderFooter } from '../partials/footer';
import { renderHeader } from '../partials/header';
import { arrowUpRightSvg } from '../partials/icons';
import { buildBreadcrumbJsonLd, buildCanonicalUrl, buildSeoDescription, buildSeoTitle, renderHead } from '../seo';

const TOPIC_CARDS = [
  {
    number: '01',
    title: 'Different levels of desire',
    promise: 'Talk about frequency without turning one partner into the problem.',
    available: true,
    href: '/free-guide/',
  },
  {
    number: '02',
    title: 'After a fight',
    promise: 'Move from guarded silence back to emotional and physical safety.',
    available: false,
    href: '/waiting-list/',
  },
  {
    number: '03',
    title: 'Feeling like roommates',
    promise: 'Rebuild small moments of warmth when daily logistics take over.',
    available: false,
    href: '/waiting-list/',
  },
  {
    number: '04',
    title: 'Performance worry',
    promise: 'Step out of self-monitoring and understand responsive arousal.',
    available: false,
    href: '/waiting-list/',
  },
  {
    number: '05',
    title: 'A new relationship',
    promise: 'Set expectations, boundaries, and health conversations early on.',
    available: false,
    href: '/waiting-list/',
  },
  {
    number: '06',
    title: 'Before the wedding',
    promise: 'Have the honest intimacy conversations most couples skip.',
    available: false,
    href: '/waiting-list/',
  },
];

export function renderTopicsIndexPage(data: SiteDataBundle): string {
  const { site, forms } = data;
  const baseUrl = site.domain.replace(/\/+$/, '');
  const topicsDesc = buildSeoDescription(
    'Explore six core relationship and intimacy topics for adults 18+. Start free with Different levels of desire or join the waiting list for upcoming guides.'
  );
  const head = renderHead(site, {
    title: buildSeoTitle('Relationship & Intimacy Topics', site.name),
    description: topicsDesc,
    path: '/topics/',
    ogImagePath: '/og/topics.png',
    keywords: [
      'relationship topics',
      'different levels of desire',
      'after a fight',
      'feeling like roommates',
      'performance worry',
      'couples communication',
    ],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: `Topics – ${site.name}`,
          description: topicsDesc,
          url: buildCanonicalUrl(site.domain, '/topics/'),
          inLanguage: 'en-GB',
          isPartOf: { '@id': `${baseUrl}/#website` },
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: TOPIC_CARDS.map((card, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: card.title,
              description: card.promise,
              url: buildCanonicalUrl(site.domain, card.href),
            })),
          },
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'Topics', path: '/topics/' },
        ]),
      ],
    },
  });

  const tilesHtml = TOPIC_CARDS.map((card) =>
    card.available
      ? `
      <a class="topic-tile" href="/free-guide/">
        <div>
          <span class="status-chip status-chip--live">Free guide available</span>
          <h2 class="topic-tile__title" style="margin-top: 0.9rem;">${card.title}</h2>
          <p class="topic-tile__promise">${card.promise}</p>
        </div>
        <span class="topic-tile__foot">
          <span>Get the free guide</span>
          <span class="topic-tile__arrow">${arrowUpRightSvg}</span>
        </span>
      </a>`
      : `
      <div class="topic-tile">
        <div>
          <span class="status-chip">Coming soon</span>
          <h2 class="topic-tile__title" style="margin-top: 0.9rem;">${card.title}</h2>
          <p class="topic-tile__promise">${card.promise}</p>
        </div>
        <a class="ghost-cta" style="align-self: flex-start; margin-top: 1.5rem;" href="/waiting-list/">
          <span>Join the waiting list</span>
          <span class="ghost-cta__circle">${arrowUpRightSvg}</span>
        </a>
      </div>`
  ).join('');

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/topics/')}

  <main id="main-content">
    <section class="inner-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span>Topics</span>
        </nav>
        <h1 class="inner-hero__title">Start where you are.</h1>
        <p class="inner-hero__lead">Start free with Different levels of desire, or join the waiting list for any upcoming topic below.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="hurts-rail" style="grid-auto-flow: row; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); overflow: visible;">
          ${tilesHtml}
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

export function renderTopicPillarPage(data: SiteDataBundle, pillar: Pillar): string {
  const { site, forms, gaps, guides, articles, scripts } = data;
  const pagePath = `/topics/${pillar.slug}/`;

  const pillarGaps = gaps.filter((g) => g.pillar === pillar.number);
  const pillarGuides = guides.filter((g) => g.pillar === pillar.slug);
  const pillarArticles = articles.filter(
    (a) => a.pillar === pillar.slug && !/\[Placeholder/i.test(`${a.title} ${a.bodyMarkdown}`)
  );
  const pillarScripts = scripts.filter((s) => s.pillar === pillar.slug);

  const baseUrl = site.domain.replace(/\/+$/, '');
  const head = renderHead(site, {
    title: buildSeoTitle(pillar.name, site.name),
    description: buildSeoDescription(
      pillar.summary,
      `Browse practical guides, scripts, and essays for adults 18+ inside ${pillar.name}.`
    ),
    path: pagePath,
    ogImagePath: `/og/topic-${pillar.slug}.png`,
    keywords: [pillar.name, 'relationship education', 'adults 18+'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: pillar.name,
          description: pillar.summary,
          url: buildCanonicalUrl(site.domain, pagePath),
          inLanguage: 'en-GB',
          isPartOf: { '@id': `${baseUrl}/#website` },
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'Topics', path: '/topics/' },
          { name: pillar.name, path: pagePath },
        ]),
      ],
    },
  });

  const gapsHtml = pillarGaps
    .map(
      (g) => `
      <div class="step-card">
        <div class="step-card__num">Gap ${String(g.number).padStart(2, '0')}</div>
        <h3 style="margin-top:0.55rem; font-size:1.05rem;">${g.name}</h3>
      </div>`
    )
    .join('');

  const guidesHtml = pillarGuides
    .map(
      (guide) => `
      <article class="guide-card">
        <div>
          <span class="status-chip">${guide.priceDisplay} &middot; ${guide.launchDate}</span>
          <h3 style="margin-top: 0.9rem; font-size: 1.35rem;">${guide.title}</h3>
          <p style="margin: 0.5rem 0 0; color: var(--text-muted-dark);">${guide.subtitle}</p>
        </div>
        <a class="pill-cta pill-cta--compact" style="align-self:flex-start;" href="/guides/${guide.slug}/">
          <span>View guide</span>
          <span class="pill-cta__circle">${arrowUpRightSvg}</span>
        </a>
      </article>`
    )
    .join('');

  const articlesHtml = pillarArticles
    .map(
      (article) => `
      <article class="article-card">
        <div>
          <div class="article-card__meta"><span>Gap ${String(article.gapNumber).padStart(2, '0')}</span><span>&middot;</span><span>${article.readingTime}</span></div>
          <h3 class="article-card__title">${article.title}</h3>
          <p class="article-card__excerpt">${article.description}</p>
        </div>
        <a class="article-card__read" href="/journal/${article.slug}/">
          <span>Read</span>
          <span class="topic-tile__arrow">${arrowUpRightSvg}</span>
        </a>
      </article>`
    )
    .join('');

  const scriptsHtml = pillarScripts
    .map(
      (sc) => `
      <a class="topic-tile" href="/scripts/${sc.slug}/">
        <div>
          <span class="topic-tile__index">Script &middot; Gap ${String(sc.gapNumber).padStart(2, '0')}</span>
          <h3 class="topic-tile__title">${sc.title}</h3>
          <p class="topic-tile__promise">${sc.situation}</p>
        </div>
        <span class="topic-tile__foot"><span>Open script</span><span class="topic-tile__arrow">${arrowUpRightSvg}</span></span>
      </a>`
    )
    .join('');

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/topics/')}

  <main id="main-content">
    <section class="inner-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span>
          <a href="/topics/">Topics</a><span aria-hidden="true">/</span>
          <span>${pillar.name}</span>
        </nav>
        <h1 class="inner-hero__title">${pillar.name}</h1>
        <p class="inner-hero__lead">${pillar.summary}</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <span class="eyebrow-pill">Topic Gaps Covered</span>
        <div class="standards-grid" style="margin-top: 1.5rem;">${gapsHtml}</div>
      </div>
    </section>

    ${
      guidesHtml
        ? `<section class="section" style="padding-top:0;"><div class="container"><span class="eyebrow-pill">Guides in this workflow</span><div class="guide-grid">${guidesHtml}</div></div></section>`
        : ''
    }

    ${
      articlesHtml
        ? `<section class="section" style="padding-top:0;"><div class="container"><span class="eyebrow-pill">Journal articles</span><div class="journal-grid">${articlesHtml}</div></div></section>`
        : ''
    }

    ${
      scriptsHtml
        ? `<section class="section" style="padding-top:0;"><div class="container"><span class="eyebrow-pill">Scripts</span><div class="guide-grid">${scriptsHtml}</div></div></section>`
        : ''
    }
  </main>

  ${renderFooter(site, forms)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}
