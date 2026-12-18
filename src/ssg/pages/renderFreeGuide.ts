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

  const head = renderHead(site, {
    title: buildSeoTitle(freeGuide.title, site.name),
    description: buildSeoDescription(
      freeGuide.outcome,
      'Download this free private PDF checklist from The Intimate Desk—built for couples and adults 18+.'
    ),
    path: pagePath,
    canonicalPath: '/free-guide/',
    ogImagePath: `/og/free-guide-${freeGuide.slug}.svg`,
    keywords: [freeGuide.title, 'free intimacy guide', 'desire discrepancy checklist'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: freeGuide.title,
          description: freeGuide.outcome,
          url: pageUrl,
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'Free Guide', path: pagePath },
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
        <div class="book-stage" aria-hidden="true">
          <div class="book-3d">
            <div class="book-3d__brand">${freeGuide.cover.badge}</div>
            <div class="book-3d__title">${freeGuide.cover.title}</div>
            <div class="book-3d__foot">${freeGuide.cover.footer}</div>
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
            buttonLabel: 'Send me the guide',
            placeholder: 'Your email address',
            variant: 'dark',
            consentText: 'Free. Private. For adults 18+. Unsubscribe in one click.',
          })}

          <a class="partner-share-link" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer">
            <span>Send to your partner via WhatsApp</span>
            ${arrowUpRightSvg}
          </a>
        </div>
      </div>
    </div>
  </main>

  ${renderFooter(site)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}

export function renderFreeGuideThankYouPage(data: SiteDataBundle): string {
  const { site, guides } = data;
  const nextOffer = guides.find((g) => g.slug === 'after-the-fight-repair-protocol');
  const shareUrl = buildCanonicalUrl(site.domain, '/free-guide/');
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Thought this calm guide might be useful for us to read together: The Desire Discrepancy Conversation Checklist — ${shareUrl}`
  )}`;
  const head = renderHead(site, {
    title: `Your free guide is on its way – ${site.name}`,
    description: 'Delivery confirmation and next reading steps from The Intimate Desk.',
    path: '/free-guide/thank-you/',
    ogImagePath: '/og/home.svg',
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
      <h1 class="inner-hero__title">Check your inbox in the next two minutes.</h1>
      <p class="inner-hero__lead">
        Your copy of The Desire Discrepancy Conversation Checklist is on its way. If you prefer not to wait, use the direct download button below.
      </p>

      <div style="margin-top: 2rem; display: flex; flex-wrap: wrap; gap: 1rem; align-items: center;">
        <a class="pill-cta" href="/guides/desire-discrepancy-conversation-checklist/">
          <span>Download guide [Placeholder PDF]</span>
          <span class="pill-cta__circle">${arrowUpRightSvg}</span>
        </a>
        <a class="ghost-cta" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer">
          <span>Send to your partner via WhatsApp</span>
          <span class="ghost-cta__circle">${arrowUpRightSvg}</span>
        </a>
      </div>

      <p style="margin-top: 1.5rem; color: var(--text-muted-dark); font-size: 0.96rem;">
        You will also receive <em>The Desk Brief</em> every Thursday—one calm idea and one word-for-word script, never spam.
      </p>

      ${
        nextOffer
          ? `
      <aside class="guide-card" style="margin-top: 3rem;">
        <div>
          <span class="status-chip">${nextOffer.status === 'waiting-list' ? `Waiting list · ${nextOffer.launchDate}` : nextOffer.launchDate}</span>
          <h2 style="margin-top: 0.9rem; font-size: 1.55rem;">Optional next step: ${nextOffer.title}</h2>
          <p style="margin: 0.6rem 0 0; color: var(--text-muted-dark);">${nextOffer.subtitle}</p>
        </div>
        <a class="ghost-cta" style="align-self: flex-start;" href="/guides/${nextOffer.slug}/">
          <span>Preview ${nextOffer.priceDisplay} guide</span>
          <span class="ghost-cta__circle">${arrowUpRightSvg}</span>
        </a>
      </aside>`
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
