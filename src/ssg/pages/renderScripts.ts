import type { SiteDataBundle } from '../contentLoader';
import type { ScriptSchema } from '../schema';
import { renderFooter } from '../partials/footer';
import { renderHeader } from '../partials/header';
import { arrowUpRightSvg, BRAND_LOGO_PATH } from '../partials/icons';
import { buildBreadcrumbJsonLd, buildCanonicalUrl, buildSeoDescription, buildSeoTitle, renderHead } from '../seo';

export function renderScriptsIndexPage(data: SiteDataBundle): string {
  const { site, pillars, scripts } = data;
  const pillarMap = new Map(pillars.map((p) => [p.slug, p.name]));

  const head = renderHead(site, {
    title: buildSeoTitle('Script Library – Couples Conversation Scripts', site.name),
    description: buildSeoDescription(
      'Word-for-word conversation scripts for couples and adults 18+. Designed to help you start calm, honest intimacy talks without blame.'
    ),
    path: '/scripts/',
    ogImagePath: '/og/scripts.svg',
    keywords: ['relationship conversation scripts', 'desire discrepancy opener', 'couples communication starters'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: `Script Library – ${site.name}`,
          url: buildCanonicalUrl(site.domain, '/scripts/'),
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'Scripts', path: '/scripts/' },
        ]),
      ],
    },
  });

  const cardsHtml = scripts
    .map(
      (sc) => `
      <a class="topic-tile" href="/scripts/${sc.slug}/">
        <div>
          <span class="topic-tile__index">${pillarMap.get(sc.pillar) || sc.pillar} &middot; Gap ${String(sc.gapNumber).padStart(2, '0')}</span>
          <h2 class="topic-tile__title">${sc.title}</h2>
          <p class="topic-tile__promise">${sc.situation}</p>
        </div>
        <span class="topic-tile__foot">
          <span>Open script card</span>
          <span class="topic-tile__arrow">${arrowUpRightSvg}</span>
        </span>
      </a>`
    )
    .join('');

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/scripts/')}

  <main id="main-content">
    <section class="inner-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span>Scripts</span>
        </nav>
        <h1 class="inner-hero__title">Word-for-word scripts for hard conversations.</h1>
        <p class="inner-hero__lead">One script per page—concise enough to read once, save, or screenshot before you talk.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="guide-grid" style="margin-top:0;">${cardsHtml}</div>
      </div>
    </section>
  </main>

  ${renderFooter(site)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}

export function renderScriptDetailPage(data: SiteDataBundle, script: ScriptSchema): string {
  const { site, pillars, guides } = data;
  const pillarName = pillars.find((p) => p.slug === script.pillar)?.name || script.pillar;
  const relatedGuide = guides.find((g) => g.slug === script.relatedGuide);
  const pagePath = `/scripts/${script.slug}/`;
  const canonicalUrl = buildCanonicalUrl(site.domain, pagePath);

  const head = renderHead(site, {
    title: buildSeoTitle(`${script.title} (Script)`, site.name),
    description: buildSeoDescription(
      script.situation,
      `Copy or save this calm word-for-word conversation script from The Intimate Desk (${pillarName}).`
    ),
    path: pagePath,
    ogImagePath: `/og/script-${script.slug}.svg`,
    ogType: 'article',
    keywords: [script.title, pillarName, 'conversation script', 'couples communication'],
    articleMeta: {
      section: pillarName,
      author: site.name,
    },
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          headline: script.title,
          description: script.situation,
          mainEntityOfPage: canonicalUrl,
          publisher: {
            '@type': 'Organization',
            name: site.name,
            logo: `${site.domain.replace(/\/+$/, '')}${BRAND_LOGO_PATH}`,
          },
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'Scripts', path: '/scripts/' },
          { name: script.title, path: pagePath },
        ]),
      ],
    },
  });

  const safeCopy = script.scriptText.replace(/"/g, '&quot;');

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/scripts/')}

  <main id="main-content" class="inner-hero" style="padding-bottom: 5rem;">
    <div class="container" style="max-width: 860px;">
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="/">Home</a><span aria-hidden="true">/</span>
        <a href="/scripts/">Scripts</a><span aria-hidden="true">/</span>
        <span>Gap ${String(script.gapNumber).padStart(2, '0')}</span>
      </nav>

      <article class="script-card-stage" style="margin-top: 2rem;">
        <span class="eyebrow-pill">${pillarName} &middot; Gap ${String(script.gapNumber).padStart(2, '0')}</span>
        <h1 class="inner-hero__title" style="font-size: clamp(1.9rem, 4vw, 3rem); margin-top: 1rem;">${script.title}</h1>
        <p style="margin-top: 0.75rem; color: var(--text-muted-dark);">${script.situation}</p>

        <blockquote class="script-verbatim">${script.scriptText}</blockquote>

        <div style="margin-top: 1.5rem; display: flex; flex-wrap: wrap; gap: 0.85rem; align-items: center;">
          <button type="button" class="pill-cta pill-cta--compact" data-copy-text="${safeCopy}">
            <span>Copy script</span>
            <span class="pill-cta__circle">${arrowUpRightSvg}</span>
          </button>
          <span style="font-size: 0.82rem; color: var(--text-subtle-dark);">Designed to be saved or screenshotted privately.</span>
        </div>

        <div class="two-col-detail" style="margin-top: 2.25rem; padding-top: 1.75rem; border-top: 1px solid var(--border-dark);">
          <div>
            <h2 style="font-size: 1.05rem; color: var(--yellow);">When to use it</h2>
            <p style="margin: 0.5rem 0 0; color: var(--text-muted-dark); font-size: 0.94rem;">${script.whenToUse}</p>
          </div>
          <div>
            <h2 style="font-size: 1.05rem; color: var(--white);">What to avoid</h2>
            <p style="margin: 0.5rem 0 0; color: var(--text-muted-dark); font-size: 0.94rem;">${script.whatToAvoid}</p>
          </div>
        </div>
      </article>

      ${
        relatedGuide
          ? `
      <div class="guide-card" style="margin-top: 2rem; flex-direction: row; flex-wrap: wrap; align-items: center;">
        <div>
          <span class="eyebrow-pill">Related Guide</span>
          <h2 style="margin-top: 0.75rem; font-size: 1.4rem;">${relatedGuide.title}</h2>
        </div>
        <a class="ghost-cta" href="${relatedGuide.priceAmount === 0 ? '/free-guide/' : `/guides/${relatedGuide.slug}/`}">
          <span>View guide</span>
          <span class="ghost-cta__circle">${arrowUpRightSvg}</span>
        </a>
      </div>`
          : ''
      }
    </div>
  </main>

  ${renderFooter(site)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}
