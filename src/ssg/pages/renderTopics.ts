import type { Pillar, SiteDataBundle } from '../contentLoader';
import { renderFooter } from '../partials/footer';
import { renderHeader } from '../partials/header';
import { arrowUpRightSvg } from '../partials/icons';
import { buildBreadcrumbJsonLd, buildCanonicalUrl, buildSeoDescription, buildSeoTitle, renderHead } from '../seo';

export function renderTopicsIndexPage(data: SiteDataBundle): string {
  const { site, pillars, gaps } = data;
  const head = renderHead(site, {
    title: buildSeoTitle('Five Workflows & Topics', site.name),
    description: buildSeoDescription(
      'Explore our five educational workflows covering emotional communication, pleasure literacy, sexual health, life stages, and couples exercises.'
    ),
    path: '/topics/',
    ogImagePath: '/og/topics.svg',
    keywords: ['relationship workflows', 'communication and desire', 'pleasure literacy', 'couples exercises'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: `Topics – ${site.name}`,
          url: buildCanonicalUrl(site.domain, '/topics/'),
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'Topics', path: '/topics/' },
        ]),
      ],
    },
  });

  const tilesHtml = pillars
    .map((pillar) => {
      const gapCount = gaps.filter((g) => g.pillar === pillar.number).length;
      return `
      <a class="topic-tile" href="/topics/${pillar.slug}/">
        <div>
          <span class="topic-tile__index">Workflow 0${pillar.number} &middot; ${gapCount} topics</span>
          <h2 class="topic-tile__title">${pillar.name}</h2>
          <p class="topic-tile__promise">${pillar.summary}</p>
        </div>
        <span class="topic-tile__foot">
          <span>Open workflow hub</span>
          <span class="topic-tile__arrow">${arrowUpRightSvg}</span>
        </span>
      </a>`;
    })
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
          <a href="/">Home</a><span aria-hidden="true">/</span><span>Topics</span>
        </nav>
        <h1 class="inner-hero__title">Five workflows. Thirty practical topics.</h1>
        <p class="inner-hero__lead">Every article, script, and guide sits inside one of five core workflows so you can find clear help quickly.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="hurts-rail" style="grid-auto-flow: row; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); overflow: visible;">
          ${tilesHtml}
        </div>
      </div>
    </section>
  </main>

  ${renderFooter(site)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}

export function renderTopicPillarPage(data: SiteDataBundle, pillar: Pillar): string {
  const { site, gaps, guides, articles, scripts } = data;
  const pagePath = `/topics/${pillar.slug}/`;

  const pillarGaps = gaps.filter((g) => g.pillar === pillar.number);
  const pillarGuides = guides.filter((g) => g.pillar === pillar.slug);
  const pillarArticles = articles.filter((a) => a.pillar === pillar.slug);
  const pillarScripts = scripts.filter((s) => s.pillar === pillar.slug);

  const head = renderHead(site, {
    title: buildSeoTitle(pillar.name, site.name),
    description: buildSeoDescription(
      pillar.summary,
      `Browse practical guides, scripts, and essays for adults 18+ inside ${pillar.name}.`
    ),
    path: pagePath,
    ogImagePath: `/og/topic-${pillar.slug}.svg`,
    keywords: [pillar.name, 'relationship education', 'adults 18+'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: pillar.name,
          description: pillar.summary,
          url: buildCanonicalUrl(site.domain, pagePath),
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

  ${renderFooter(site)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}
