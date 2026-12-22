import type { SiteDataBundle } from '../contentLoader';
import type { ScriptSchema } from '../schema';
import { renderFooter } from '../partials/footer';
import { renderHeader } from '../partials/header';
import { arrowUpRightSvg, BRAND_LOGO_PATH } from '../partials/icons';
import { buildBreadcrumbJsonLd, buildCanonicalUrl, buildSeoDescription, buildSeoTitle, renderHead } from '../seo';

const FEATURED_SCRIPTS = [
  {
    number: '01',
    label: 'Starting the conversation',
    text: 'I’d like to talk about us, about closeness. Nothing is wrong; I want us to be better at this. Is now okay, or shall we pick a time?',
  },
  {
    number: '02',
    label: 'A warm no',
    text: 'I’m not saying no to you. I’m saying not tonight. Can we pick when? Or could we cuddle instead?',
  },
  {
    number: '03',
    label: 'Hearing a no',
    text: 'Thank you for telling me. I’m a bit disappointed, and I’m okay. Can we do something else instead, or choose another time?',
  },
  {
    number: '04',
    label: 'Pausing when it heats up',
    text: 'I want to keep talking and I’m getting overwhelmed. Can we pause for 20 minutes and come back to this?',
  },
  {
    number: '05',
    label: 'Appreciation',
    text: 'Something I really appreciate about us is [specific thing].',
  },
];

export function renderScriptsIndexPage(data: SiteDataBundle): string {
  const { site, forms } = data;

  const baseUrl = site.domain.replace(/\/+$/, '');
  const scriptsDesc = buildSeoDescription(
    'Five calm, word-for-word conversation scripts for couples. Copy or save them privately before your next talk about desire, boundaries, or repair.'
  );
  const head = renderHead(site, {
    title: buildSeoTitle('Five Conversation Scripts', site.name),
    description: scriptsDesc,
    path: '/scripts/',
    ogImagePath: '/og/scripts.svg',
    keywords: [
      'relationship conversation scripts',
      'starting the conversation',
      'a warm no',
      'couples scripts',
      'desire discrepancy scripts',
    ],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: `Scripts – ${site.name}`,
          description: scriptsDesc,
          url: buildCanonicalUrl(site.domain, '/scripts/'),
          inLanguage: 'en-GB',
          isPartOf: { '@id': `${baseUrl}/#website` },
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: FEATURED_SCRIPTS.map((sc, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: sc.label,
              description: sc.text,
            })),
          },
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'Scripts', path: '/scripts/' },
        ]),
      ],
    },
  });

  const cardsHtml = FEATURED_SCRIPTS.map((sc) => {
    const safeCopy = sc.text.replace(/"/g, '&quot;');
    return `
      <article class="script-save-card">
        <div class="script-save-card__head">
          <span class="topic-tile__index">${sc.number}</span>
          <h2 class="script-save-card__label">${sc.label}</h2>
        </div>
        <blockquote class="script-save-card__quote">${sc.text}</blockquote>
        <div class="script-save-card__actions">
          <button type="button" class="ghost-cta ghost-cta--compact" data-copy-text="${safeCopy}">
            <span>Save / copy script</span>
          </button>
        </div>
      </article>`;
  }).join('');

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
        <p class="inner-hero__lead">Concise enough to copy, save, or screenshot privately before you talk.</p>
      </div>
    </section>

    <section class="section">
      <div class="container" style="max-width: 920px;">
        <div class="script-save-grid">
          ${cardsHtml}
        </div>

        <div class="scripts-footer-cta">
          <p class="scripts-footer-cta__text">These are five of the ten scripts in the free guide</p>
          <a class="pill-cta" href="/free-guide/">
            <span>Get the free guide</span>
            <span class="pill-cta__circle">${arrowUpRightSvg}</span>
          </a>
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

export function renderScriptDetailPage(data: SiteDataBundle, script: ScriptSchema): string {
  const { site, forms, pillars, guides } = data;
  const pillarName = pillars.find((p) => p.slug === script.pillar)?.name || script.pillar;
  const relatedGuide = guides.find((g) => g.slug === script.relatedGuide);
  const pagePath = `/scripts/${script.slug}/`;
  const canonicalUrl = buildCanonicalUrl(site.domain, pagePath);

  const baseUrl = site.domain.replace(/\/+$/, '');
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
          image: `${baseUrl}/og/script-${script.slug}.svg`,
          inLanguage: 'en-GB',
          articleSection: pillarName,
          mainEntityOfPage: canonicalUrl,
          isPartOf: { '@id': `${baseUrl}/#website` },
          author: { '@type': 'Organization', name: site.name },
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

  ${renderFooter(site, forms)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}
