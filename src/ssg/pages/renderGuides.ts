import type { GuideItem, SiteDataBundle } from '../contentLoader';
import { renderFooter } from '../partials/footer';
import { renderBeehiivForm } from '../partials/forms';
import { renderHeader } from '../partials/header';
import { arrowUpRightSvg, checkSvg, plusSvg } from '../partials/icons';
import { buildBreadcrumbJsonLd, buildCanonicalUrl, buildSeoDescription, buildSeoTitle, renderHead } from '../seo';

function formatStatusLabel(guide: GuideItem): string {
  if (guide.status === 'on-sale') return guide.priceAmount === 0 ? 'Free · Available now' : 'Available now';
  if (guide.status === 'waiting-list') return `Waiting list · ${guide.launchDate}`;
  return `Coming soon · ${guide.launchDate}`;
}

export function renderGuidesIndexPage(data: SiteDataBundle): string {
  const { site, forms } = data;
  const head = renderHead(site, {
    title: buildSeoTitle('Guides & Editions', site.name),
    description: buildSeoDescription(
      'Read The Desire Discrepancy Guide for free today, and join the waiting list for upcoming guides from The Intimate Desk.'
    ),
    path: '/guides/',
    ogImagePath: '/og/guides.svg',
    keywords: ['The Desire Discrepancy Guide', 'relationship guides', 'couples guides', 'waiting list'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: `Guides & Editions – ${site.name}`,
          url: buildCanonicalUrl(site.domain, '/guides/'),
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'Guides', path: '/guides/' },
        ]),
      ],
    },
  });

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/guides/')}

  <main id="main-content">
    <section class="inner-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span>Guides</span>
        </nav>
        <h1 class="inner-hero__title">Calm, structured guides for adults.</h1>
        <p class="inner-hero__lead">
          Start free today with The Desire Discrepancy Guide, and join the waiting list for upcoming editions.
        </p>
      </div>
    </section>

    <section class="section" style="padding-bottom: 2.5rem;">
      <div class="container">
        <article class="guide-featured-card">
          <div class="book-stage" aria-hidden="true">
            <div class="book-3d">
              <div class="book-3d__brand">The Intimate Desk &middot; Free Edition</div>
              <div class="book-3d__title">The Desire Discrepancy Guide</div>
              <div class="book-3d__foot">Free &middot; Instant PDF &middot; 12 pages</div>
            </div>
          </div>
          <div>
            <span class="status-chip status-chip--live">Free &middot; Available now</span>
            <h2 class="section-heading" style="margin-top: 1rem;">The Desire Discrepancy Guide</h2>
            <p style="margin: 0.75rem 0 0; color: var(--text-muted-dark); max-width: 52ch;">
              Start with one honest conversation about desire—without blame, defensiveness, or guesswork.
            </p>
            <ul class="check-list">
              <li>
                <span class="check-list__dot">${checkSvg}</span>
                <span>Scripts you can use tonight.</span>
              </li>
              <li>
                <span class="check-list__dot">${checkSvg}</span>
                <span>A partner worksheet for two.</span>
              </li>
              <li>
                <span class="check-list__dot">${checkSvg}</span>
                <span>A 14-day mini plan, five minutes a day.</span>
              </li>
            </ul>
            <div style="margin-top: 1.75rem;">
              <a class="pill-cta" href="/free-guide/">
                <span>Get the free guide</span>
                <span class="pill-cta__circle">${arrowUpRightSvg}</span>
              </a>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section class="section" style="padding-top: 1rem;">
      <div class="container">
        <span class="eyebrow-pill">Upcoming editions</span>
        <h2 class="section-heading" style="font-size: clamp(1.7rem, 3vw, 2.5rem);">Coming soon</h2>

        <div class="guide-grid" style="margin-top: 1.75rem;">
          <article class="guide-card">
            <div>
              <span class="status-chip">Coming soon</span>
              <h3 style="margin-top: 1rem; font-size: 1.45rem;">The After-the-Fight Repair Protocol</h3>
              <p style="margin: 0.55rem 0 0; color: var(--text-muted-dark);">
                The After-the-Fight Repair Protocol, planned for late January.
              </p>
            </div>
            <a class="ghost-cta" style="align-self: flex-start;" href="#guides-waitlist" data-waitlist-target="The After-the-Fight Repair Protocol (planned for late January)">
              <span>Join the waiting list</span>
              <span class="ghost-cta__circle">${arrowUpRightSvg}</span>
            </a>
          </article>

          <article class="guide-card">
            <div>
              <span class="status-chip">Coming soon</span>
              <h3 style="margin-top: 1rem; font-size: 1.45rem;">The Desire Discrepancy Truce System</h3>
              <p style="margin: 0.55rem 0 0; color: var(--text-muted-dark);">
                The Desire Discrepancy Truce System, planned for early 2027.
              </p>
            </div>
            <a class="ghost-cta" style="align-self: flex-start;" href="#guides-waitlist" data-waitlist-target="The Desire Discrepancy Truce System (planned for early 2027)">
              <span>Join the waiting list</span>
              <span class="ghost-cta__circle">${arrowUpRightSvg}</span>
            </a>
          </article>
        </div>
      </div>
    </section>

    <section id="guides-waitlist" class="section" style="padding-top: 0;">
      <div class="container" style="max-width: 820px;">
        <div class="waitlist-panel">
          <span class="eyebrow-pill">Waiting list</span>
          <h2 style="margin-top: 1rem; font-size: clamp(1.6rem, 3vw, 2.2rem);">Be the first to hear when upcoming guides open.</h2>
          <p class="waitlist-panel__label" data-waitlist-label>Join the waiting list for The After-the-Fight Repair Protocol or The Desire Discrepancy Truce System.</p>
          ${renderBeehiivForm({
            formKey: 'guidesWaitlist',
            formsConfig: forms,
            buttonLabel: 'Join the waiting list',
            placeholder: 'Your email address',
            variant: 'dark',
          })}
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

export function renderGuideDetailPage(data: SiteDataBundle, guide: GuideItem): string {
  const { site, forms } = data;
  const pagePath = `/guides/${guide.slug}/`;
  const canonicalUrl = buildCanonicalUrl(site.domain, pagePath);

  const availabilityUrl =
    guide.status === 'on-sale'
      ? 'https://schema.org/InStock'
      : guide.status === 'waiting-list'
        ? 'https://schema.org/PreOrder'
        : 'https://schema.org/PreSale';

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: guide.title,
        description: guide.outcomeHeadline,
        url: canonicalUrl,
        offers: {
          '@type': 'Offer',
          price: String(guide.priceAmount),
          priceCurrency: 'USD',
          availability: availabilityUrl,
        },
      },
      buildBreadcrumbJsonLd(site.domain, [
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides/' },
        { name: guide.title, path: pagePath },
      ]),
    ],
  };

  if (guide.faq.length > 0) {
    (jsonLd['@graph'] as Array<Record<string, unknown>>).push({
      '@type': 'FAQPage',
      mainEntity: guide.faq.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }

  const head = renderHead(site, {
    title: buildSeoTitle(guide.title, site.name),
    description: buildSeoDescription(
      guide.outcomeHeadline,
      `${guide.pillarName} digital edition with discreet billing and instant PDF delivery for adults 18+.`
    ),
    path: pagePath,
    ogImagePath: `/og/guide-${guide.slug}.svg`,
    keywords: [guide.title, guide.pillarName, 'digital intimacy guide', 'couples workbook'],
    noindex: guide.draft,
    jsonLd,
  });

  const actionBlock =
    guide.status === 'on-sale'
      ? `
      <div style="margin-top: 1.75rem;">
        <a class="pill-cta" href="${guide.checkoutLink || '/free-guide/'}" ${guide.checkoutLink.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>
          <span>${guide.priceAmount === 0 ? 'Get the free guide' : `Buy now — ${guide.priceDisplay}`}</span>
          <span class="pill-cta__circle">${arrowUpRightSvg}</span>
        </a>
        ${guide.draft ? '<p style="margin-top:0.65rem; font-size:0.8rem; color:var(--yellow);">Draft demo item — excluded from production build.</p>' : ''}
      </div>`
      : guide.status === 'waiting-list'
        ? `
      <div style="margin-top: 1.75rem;">
        <p style="margin:0 0 0.5rem; font-weight:700; color:var(--yellow);">Join the waiting list (${guide.launchDate})</p>
        ${renderBeehiivForm({
          formKey: guide.waitlistFormId || 'repairProtocolWaitlist',
          formsConfig: forms,
          buttonLabel: 'Notify me on launch',
          placeholder: 'Your email address',
          variant: 'dark',
          consentText: 'One private email when this edition opens. Adults 18+.',
        })}
      </div>`
        : `
      <div style="margin-top: 1.75rem;">
        <a class="pill-cta" href="/newsletter/">
          <span>Get notified (${guide.launchDate})</span>
          <span class="pill-cta__circle">${arrowUpRightSvg}</span>
        </a>
      </div>`;

  const insideList = guide.whatIsInside
    .map(
      (item) => `
      <li>
        <span class="check-list__dot">${checkSvg}</span>
        <span>${item}</span>
      </li>`
    )
    .join('');

  const forList = guide.whoItIsFor
    .map(
      (item) => `
      <li>
        <span class="check-list__dot">${checkSvg}</span>
        <span>${item}</span>
      </li>`
    )
    .join('');

  const samplesHtml = guide.samplePages
    .map(
      (sp) => `
      <article class="sample-card">
        <h3>${sp.title}</h3>
        <p>${sp.excerpt}</p>
      </article>`
    )
    .join('');

  const faqHtml = guide.faq
    .map(
      (f) => `
      <details class="faq-item">
        <summary>
          <span>${f.question}</span>
          <span class="faq-item__icon" aria-hidden="true">${plusSvg}</span>
        </summary>
        <div class="faq-item__body"><p style="margin:0;">${f.answer}</p></div>
      </details>`
    )
    .join('');

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/guides/')}

  <main id="main-content">
    <section class="inner-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span>
          <a href="/guides/">Guides</a><span aria-hidden="true">/</span>
          <span>${guide.title}</span>
        </nav>

        <div class="product-split" style="margin-top: 2rem;">
          <div class="book-stage" aria-hidden="true">
            <div class="book-3d">
              <div class="book-3d__brand">${guide.pillarName}</div>
              <div class="book-3d__title">${guide.title}</div>
              <div class="book-3d__foot">${guide.priceDisplay} &middot; ${guide.pages}</div>
            </div>
          </div>

          <div>
            <span class="status-chip ${guide.status === 'on-sale' ? 'status-chip--live' : ''}">${formatStatusLabel(guide)}</span>
            <h1 class="inner-hero__title" style="margin-top: 1rem;">${guide.outcomeHeadline}</h1>
            <p class="inner-hero__lead">${guide.subtitle}</p>
            <p style="margin-top: 0.9rem; font-size: 0.92rem; color: var(--text-subtle-dark);">
              ${guide.priceDisplay}${guide.foundingPriceDisplay ? ` (${guide.foundingPriceDisplay})` : ''} &middot; ${guide.pages}
            </p>

            ${actionBlock}

            <div class="discreet-box">
              <strong style="color: var(--white);">Discreet billing &amp; instant digital delivery.</strong>
              <span style="display:block; margin-top: 0.3rem;">${guide.guaranteeText} Educational framework only, not medical advice.</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container two-col-detail">
        <div>
          <span class="eyebrow-pill">What is inside</span>
          <h2 style="margin-top: 1rem; font-size: 1.8rem;">Practical structure, zero filler.</h2>
          <ul class="check-list">${insideList}</ul>
        </div>
        <div>
          <span class="eyebrow-pill">Who it is for</span>
          <h2 style="margin-top: 1rem; font-size: 1.8rem;">Built for real schedules and privacy.</h2>
          <ul class="check-list">${forList}</ul>
        </div>
      </div>
    </section>

    <section class="section section--ivory">
      <div class="container">
        <span class="eyebrow-pill eyebrow-pill--ivory">Sample pages</span>
        <h2 class="section-heading" style="color: var(--text-on-ivory);">Inside the pages.</h2>
        <div class="sample-grid">${samplesHtml}</div>
      </div>
    </section>

    ${
      faqHtml
        ? `
    <section class="section">
      <div class="container" style="max-width: 920px;">
        <span class="eyebrow-pill">FAQ</span>
        <h2 class="section-heading">Before you decide.</h2>
        <div class="faq-list">${faqHtml}</div>
      </div>
    </section>`
        : ''
    }
  </main>

  ${renderFooter(site)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}
