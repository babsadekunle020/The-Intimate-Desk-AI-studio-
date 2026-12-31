import type { SiteDataBundle } from '../contentLoader';
import type { FreeGuideSchema } from '../schema';
import { renderFooter } from '../partials/footer';
import { renderBeehiivForm } from '../partials/forms';
import { renderHeader } from '../partials/header';
import { arrowUpRightSvg, checkSvg, renderBrandLogo } from '../partials/icons';
import { buildBreadcrumbJsonLd, buildCanonicalUrl, buildSeoDescription, buildSeoTitle, renderHead } from '../seo';

export function renderFreeGuidePage(data: SiteDataBundle, freeGuide: FreeGuideSchema, pagePath: string): string {
  const { site, forms } = data;
  const pageUrl = buildCanonicalUrl(site.domain, pagePath);
  const whatsappText = encodeURIComponent(
    `Thought this calm guide might be useful for us to read together: ${freeGuide.title} — ${pageUrl}`
  );
  const whatsappUrl = `https://wa.me/?text=${whatsappText}`;

  const bulletsHtml = freeGuide.bullets
    .map(
      (b) => `
      <li>
        <span class="check-list__dot">${checkSvg}</span>
        <span>${b}</span>
      </li>`
    )
    .join('');

  const baseUrl = site.domain.replace(/\/+$/, '');
  const freeGuideDesc = buildSeoDescription(
    freeGuide.outcome,
    'Get this free 12-page PDF guide with scripts, partner worksheet, and a 14-day plan from The Intimate Desk.'
  );
  const head = renderHead(site, {
    title: buildSeoTitle(`${freeGuide.title} (Free PDF)`, site.name),
    description: freeGuideDesc,
    path: pagePath,
    canonicalPath: '/free-guide/',
    ogImagePath: `/og/free-guide-${freeGuide.slug}.png`,
    keywords: [
      freeGuide.title,
      'free intimacy guide',
      'desire discrepancy PDF',
      'couples conversation scripts',
      'different levels of desire',
    ],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: freeGuide.title,
          description: freeGuideDesc,
          url: pageUrl,
          inLanguage: 'en-GB',
          isPartOf: { '@id': `${baseUrl}/#website` },
          primaryImageOfPage: {
            '@type': 'ImageObject',
            url: `${baseUrl}/og/free-guide-${freeGuide.slug}.png`,
            width: 1200,
            height: 630,
          },
          mainEntity: {
            '@type': 'Book',
            name: freeGuide.title,
            bookFormat: 'https://schema.org/EBook',
            inLanguage: 'en-GB',
            numberOfPages: 12,
            description: freeGuide.outcome,
            publisher: { '@id': `${baseUrl}/#organization` },
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'GBP',
              availability: 'https://schema.org/InStock',
              url: buildCanonicalUrl(site.domain, '/free-guide/'),
            },
          },
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'Free Guide', path: '/free-guide/' },
        ]),
      ],
    },
  });

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <a class="skip-link" href="#main-content">Skip to content</a>
  <div class="film-grain" aria-hidden="true"></div>

  <header class="minimal-header">
    <div class="minimal-header__inner">
      <a class="brand-wordmark" href="/" aria-label="${site.name} home">
        ${renderBrandLogo(site.name, 'header')}
      </a>
      <span class="minimal-header__note">${site.ageNotice}</span>
    </div>
  </header>

  <main id="main-content" class="section" style="padding-top: clamp(3rem, 7vw, 5.5rem);">
    <div class="container">
      <div class="featured-guide-box">
        <div class="book-stage">
          <div class="book-3d book-3d--cover">
            <img
              class="book-3d__cover-img"
              src="/assets/aistudio/TID_Desire_Discrepancy_Guide_Cover_bb336da8.png"
              alt="The Desire Discrepancy Guide cover"
              width="1191"
              height="1684"
              decoding="async"
            />
          </div>
        </div>

        <div>
          <span class="eyebrow-pill">Free Guide &middot; Instant PDF</span>
          <h1 class="inner-hero__title" style="margin-top: 1rem;">${freeGuide.outcome}</h1>

          <ul class="check-list">
            ${bulletsHtml}
          </ul>

          ${renderBeehiivForm({
            formKey: freeGuide.formId,
            formsConfig: forms,
            apiForm: 'guide',
            buttonLabel: 'Send me the guide',
            placeholder: 'Your email address',
            variant: 'dark',
          })}

          <a class="partner-share-link" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer">
            <span>Send to your partner via WhatsApp</span>
            ${arrowUpRightSvg}
          </a>
        </div>
      </div>
    </div>
  </main>

  ${renderFooter(site, forms)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}

export function renderGuideDownloadPage(data: SiteDataBundle): string {
  const { site, forms } = data;
  const pagePath = '/guide/';
  const head = renderHead(site, {
    title: `Your guide – ${site.name}`,
    description: 'Download The Desire Discrepancy Guide from The Intimate Desk.',
    path: pagePath,
    ogImagePath: '/og/home.png',
    noindex: true,
  });

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/free-guide/')}

  <main id="main-content" class="section" style="padding-top: calc(clamp(6rem, 11vw, 7.5rem) + env(safe-area-inset-top)); min-height: 76vh;">
    <div class="container">
      <div class="featured-guide-box">
        <div class="book-stage">
          <div class="book-3d book-3d--cover">
            <img
              class="book-3d__cover-img"
              src="/assets/aistudio/TID_Desire_Discrepancy_Guide_Cover_bb336da8.png"
              alt="The Desire Discrepancy Guide cover"
              width="1191"
              height="1684"
              decoding="async"
            />
          </div>
        </div>

        <div>
          <span class="eyebrow-pill">Free Guide &middot; PDF</span>
          <h1 class="inner-hero__title" style="margin-top: 1rem;">Your guide</h1>
          <p class="inner-hero__lead" style="margin-top: 0.75rem;">Start on page 2, Say this tonight</p>

          <div style="margin-top: 2rem;">
            <a class="pill-cta" href="/files/TID_Free_Guide_A_Desire_Discrepancy_Guide.pdf" download="TID_Free_Guide_A_Desire_Discrepancy_Guide.pdf">
              <span>Download the guide</span>
              <span class="pill-cta__circle">${arrowUpRightSvg}</span>
            </a>
          </div>

          <div style="margin-top: 1.75rem; display: flex; flex-wrap: wrap; gap: 0.85rem 1.5rem; font-size: 0.94rem;">
            <a href="/newsletter/" style="color: var(--text-muted-dark); text-decoration: underline; text-underline-offset: 3px;">Join The Desk Brief</a>
            <a href="/waiting-list/" style="color: var(--text-muted-dark); text-decoration: underline; text-underline-offset: 3px;">Join the Truce System waiting list</a>
          </div>
        </div>
      </div>
    </div>
  </main>

  ${renderFooter(site, forms)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}

export function renderFreeGuideThankYouPage(data: SiteDataBundle): string {
  const { site, forms } = data;
  const whatsappText =
    'I found a calm, practical guide on talking about different levels of desire without blame. Thought it might help us: https://theintimatedesk.com/free-guide/';
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;
  const head = renderHead(site, {
    title: `Your free guide is on its way – ${site.name}`,
    description: 'Delivery confirmation and next reading steps from The Intimate Desk.',
    path: '/free-guide/thank-you/',
    ogImagePath: '/og/home.png',
    noindex: true,
  });

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/free-guide/')}

  <main id="main-content" class="inner-hero" style="min-height: 76vh;">
    <div class="container" style="max-width: 820px;">
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="/">Home</a><span aria-hidden="true">/</span>
        <a href="/free-guide/">Free Guide</a><span aria-hidden="true">/</span>
        <span>Thank you</span>
      </nav>
      <span class="eyebrow-pill" style="margin-top: 1rem;">Delivered</span>
      <h1 class="inner-hero__title">Check your inbox. If it is in Promotions or Spam, drag it to your main inbox.</h1>

      <div style="margin-top: 2rem; display: flex; flex-wrap: wrap; gap: 1rem; align-items: center;">
        <a class="pill-cta" href="/guide/">
          <span>Download the guide now</span>
          <span class="pill-cta__circle">${arrowUpRightSvg}</span>
        </a>
        <a
          class="ghost-cta"
          href="${whatsappUrl}"
          target="_blank"
          rel="noopener noreferrer"
          data-share-guide
          data-share-text="${whatsappText.replace(/"/g, '&quot;')}"
        >
          <span>Share this guide</span>
          <span class="ghost-cta__circle">${arrowUpRightSvg}</span>
        </a>
      </div>

      <p style="margin-top: 1.5rem; color: var(--text-muted-dark); font-size: 0.96rem;">
        You will also receive <a href="/newsletter/" style="color: var(--yellow); text-decoration: underline; text-underline-offset: 3px;">The Desk Brief</a> every Sunday—one idea, one script and one sourced myth correction.
      </p>
    </div>
  </main>

  ${renderFooter(site, forms)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}
