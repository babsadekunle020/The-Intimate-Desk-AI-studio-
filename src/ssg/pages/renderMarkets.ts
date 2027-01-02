import type { SiteDataBundle } from '../contentLoader';
import { renderBeehiivForm } from '../partials/forms';
import { arrowUpRightSvg, checkSvg, closeSvg, menuSvg, plusSvg, renderBrandLogo } from '../partials/icons';
import { buildBreadcrumbJsonLd, buildCanonicalUrl, buildSeoDescription, buildSeoTitle, renderHead } from '../seo';

interface MarketNavItem {
  label: string;
  href: string;
}

function isLinkActive(currentPath: string, href: string): boolean {
  if (href === '/') return false;
  return currentPath === href;
}

function renderMarketHeader(
  siteName: string,
  marketLabel: string,
  homeHref: string,
  freeGuideHref: string,
  currentPath: string,
  variant: 'africa' | 'us'
): string {
  const navItems: MarketNavItem[] = [
    { label: 'Home', href: homeHref },
    { label: 'Free Guide', href: freeGuideHref },
    { label: 'About', href: '/about/' },
    { label: 'All TID', href: '/' },
  ];

  const desktopLinks = navItems
    .map((item) => {
      const active = isLinkActive(currentPath, item.href);
      return `<a href="${item.href}"${active ? ' class="is-active" aria-current="page"' : ''}>${item.label}</a>`;
    })
    .join('\n        ');

  const mobileLinks = navItems
    .map((item) => {
      const active = isLinkActive(currentPath, item.href);
      return `<a href="${item.href}"${active ? ' class="is-active" aria-current="page"' : ''}>${item.label}</a>`;
    })
    .join('\n      ');

  return `
  <a class="skip-link" href="#main-content">Skip to content</a>
  <div class="scroll-progress" aria-hidden="true" data-scroll-progress></div>

  <header class="site-header market-header market-header--${variant}" data-site-header>
    <div class="site-header__bar market-header__bar">
      <a class="brand-wordmark market-brand" href="${homeHref}" aria-label="${marketLabel} home">
        ${renderBrandLogo(siteName, 'header')}
        <span class="market-brand__tag">${variant === 'africa' ? 'Africa' : 'US'}</span>
      </a>

      <nav class="site-nav market-nav" aria-label="Primary navigation">
        ${desktopLinks}
      </nav>

      <div class="header-actions">
        <a class="market-btn market-btn--primary market-btn--sm header-free-guide-cta" href="${freeGuideHref}">
          <span>Free Guide</span>
          <span class="market-btn__circle" aria-hidden="true">${arrowUpRightSvg}</span>
        </a>
        <button
          type="button"
          class="menu-toggle market-menu-toggle"
          aria-label="Open menu"
          aria-expanded="false"
          aria-controls="mobile-nav-drawer"
          data-menu-open
        >
          ${menuSvg}
        </button>
      </div>
    </div>
  </header>

  <div
    id="mobile-nav-drawer"
    class="mobile-drawer market-drawer market-drawer--${variant}"
    role="dialog"
    aria-modal="true"
    aria-label="Site navigation"
    data-open="false"
    hidden
  >
    <div class="mobile-drawer__top">
      <a class="brand-wordmark market-brand" href="${homeHref}" aria-label="${marketLabel} home">
        ${renderBrandLogo(siteName, 'header')}
        <span class="market-brand__tag">${variant === 'africa' ? 'Africa' : 'US'}</span>
      </a>
      <button type="button" class="menu-toggle market-menu-toggle" aria-label="Close menu" data-menu-close>
        ${closeSvg}
      </button>
    </div>

    <nav class="mobile-drawer__links" aria-label="Mobile navigation">
      ${mobileLinks}
      <a class="market-btn market-btn--primary mobile-drawer__cta" href="${freeGuideHref}">
        <span>Get the free guide</span>
        <span class="market-btn__circle" aria-hidden="true">${arrowUpRightSvg}</span>
      </a>
    </nav>

    <div class="mobile-drawer__meta">
      <p style="margin:0 0 0.35rem; font-weight: 600;">For adults 18+.</p>
      <p style="margin:0;">${variant === 'africa' ? 'Educational publishing only. Not medical or therapy advice.' : 'Educational resource only. Not counseling, therapy, or medical advice.'}</p>
    </div>
  </div>`;
}

function renderMarketFooter(variant: 'africa' | 'us', homeHref: string, freeGuideHref: string): string {
  const year = new Date().getFullYear();
  if (variant === 'africa') {
    return `
  <footer class="market-footer market-footer--africa">
    <div class="container market-footer__inner">
      <div>
        <a class="market-footer__brand" href="${homeHref}">The Intimate Desk &middot; Africa</a>
        <p class="market-footer__copy">Calm, practical education for couples. For adults 18+.</p>
      </div>
      <nav class="market-footer__links" aria-label="TID Africa footer">
        <a href="${homeHref}">Home</a>
        <a href="${freeGuideHref}">Free Guide</a>
        <a href="/about/">About</a>
        <a href="/">All TID</a>
        <a href="/privacy/">Privacy</a>
        <a href="/terms/">Terms</a>
        <a href="/disclaimer/">Disclaimer</a>
        <a href="/contact/">Contact</a>
      </nav>
    </div>
    <div class="container market-footer__bottom">
      <p>&copy; ${year} The Intimate Desk. Educational only, not medical or therapy advice.</p>
    </div>
  </footer>`;
  }

  return `
  <footer class="market-footer market-footer--us">
    <div class="container market-footer__inner">
      <div>
        <a class="market-footer__brand" href="${homeHref}">The Intimate Desk &middot; US</a>
        <p class="market-footer__copy">Private, practical relationship education for adults 18+.</p>
      </div>
      <nav class="market-footer__links" aria-label="TID US footer">
        <a href="${homeHref}">Home</a>
        <a href="${freeGuideHref}">Free Guide</a>
        <a href="/about/">About</a>
        <a href="/">All TID</a>
        <a href="/privacy/">Privacy</a>
        <a href="/terms/">Terms</a>
        <a href="/disclaimer/">Disclaimer</a>
        <a href="/contact/">Contact</a>
      </nav>
    </div>
    <div class="container market-footer__bottom">
      <p>&copy; ${year} The Intimate Desk. Educational resource only, not counseling or medical advice.</p>
    </div>
  </footer>`;
}

/* ==========================================================================
   AFRICA PAGES (market="africa")
   ========================================================================== */

export function renderAfricaHomePage(data: SiteDataBundle): string {
  const { site } = data;
  const pagePath = '/africa/';
  const baseUrl = site.domain.replace(/\/+$/, '');
  const desc = buildSeoDescription(
    'Calm, practical education for couples in Africa. Explore desire, repair, confidence, and pleasure literacy—no blame, no pressure, consent always.'
  );
  const head = renderHead(site, {
    title: buildSeoTitle('TID Africa – Calm Education for Couples', site.name),
    description: desc,
    path: pagePath,
    ogImagePath: '/og/africa.png',
    keywords: ['TID Africa', 'Desire Discrepancy Guide', 'relationship education for couples', 'mismatched libido'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: 'The Intimate Desk – Africa',
          description: desc,
          url: buildCanonicalUrl(site.domain, pagePath),
          inLanguage: 'en-GB',
          isPartOf: { '@id': `${baseUrl}/#website` },
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'TID Africa', path: pagePath },
        ]),
      ],
    },
  });

  const pillars = [
    { num: '01', title: 'Desire', body: 'Mismatched libido, saying no kindly.' },
    { num: '02', title: 'Repair', body: 'Coming back after a fight.' },
    { num: '03', title: 'Confidence', body: 'Asking, taking feedback.' },
    { num: '04', title: 'Pleasure literacy', body: 'How desire can work.' },
  ];

  const pillarsHtml = pillars
    .map(
      (p) => `
      <article class="market-card market-card--africa">
        <span class="market-card__num">${p.num}</span>
        <h3 class="market-card__title">${p.title}</h3>
        <p class="market-card__body">${p.body}</p>
      </article>`
    )
    .join('');

  return `<!doctype html>
<html lang="en-GB">
${head}
<body class="market-page market-africa">
  ${renderMarketHeader(site.name, 'TID Africa', '/africa/', '/africa/free-guide/', pagePath, 'africa')}

  <main id="main-content">
    <section class="market-hero market-hero--africa">
      <div class="container market-hero__grid">
        <div class="market-hero__copy">
          <span class="market-eyebrow market-eyebrow--africa">TID Africa &middot; For adults 18+</span>
          <h1 class="market-hero__title">When you want different amounts of closeness.</h1>
          <p class="market-hero__sub">Calm, practical education for couples.</p>
          <div class="market-hero__actions">
            <a class="market-btn market-btn--primary" href="/africa/free-guide/">
              <span>Get the free guide</span>
              <span class="market-btn__circle" aria-hidden="true">${arrowUpRightSvg}</span>
            </a>
          </div>
        </div>
        <div class="market-hero__visual" aria-hidden="true">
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
        </div>
      </div>
    </section>

    <section class="market-band market-band--earth-soft">
      <div class="container">
        <p class="market-problem">One reaches. The other pulls back. Both can end up feeling rejected.</p>
      </div>
    </section>

    <section class="market-band market-band--earth-light">
      <div class="container">
        <span class="market-eyebrow market-eyebrow--earth-dark">What we cover</span>
        <h2 class="market-section-title">Practical starting points.</h2>
        <div class="market-grid market-grid--2x2">
          ${pillarsHtml}
        </div>
        <p class="market-principle">No blame, no pressure, consent always.</p>
      </div>
    </section>

    <section class="market-band market-band--earth-dark">
      <div class="container">
        <span class="market-eyebrow market-eyebrow--africa">Coming soon</span>
        <h2 class="market-section-title market-section-title--light">Upcoming guides.</h2>
        <div class="market-grid market-grid--2">
          <article class="market-card market-card--earth-dark">
            <span class="market-status">Coming soon</span>
            <h3 class="market-card__title">After-the-Fight Repair Protocol</h3>
          </article>
          <article class="market-card market-card--earth-dark">
            <span class="market-status">Coming soon</span>
            <h3 class="market-card__title">Desire Discrepancy Truce System</h3>
          </article>
        </div>
        <div style="margin-top: 2.25rem;">
          <a class="market-btn market-btn--primary" href="/africa/free-guide/">
            <span>Get the free guide</span>
            <span class="market-btn__circle" aria-hidden="true">${arrowUpRightSvg}</span>
          </a>
        </div>
      </div>
    </section>
  </main>

  ${renderMarketFooter('africa', '/africa/', '/africa/free-guide/')}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}

export function renderAfricaFreeGuidePage(data: SiteDataBundle): string {
  const { site, forms } = data;
  const pagePath = '/africa/free-guide/';
  const baseUrl = site.domain.replace(/\/+$/, '');
  const desc = buildSeoDescription(
    'The free Desire Discrepancy Guide for couples. Learn why different desire is not rejection, how the pressure-withdrawal loop works, and words to open the talk.'
  );
  const head = renderHead(site, {
    title: buildSeoTitle('Free Desire Discrepancy Guide – TID Africa', site.name),
    description: desc,
    path: pagePath,
    ogImagePath: '/og/africa-free-guide.png',
    keywords: ['Desire Discrepancy Guide', 'TID Africa', 'free guide for couples'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: 'The Desire Discrepancy Guide – TID Africa',
          description: desc,
          url: buildCanonicalUrl(site.domain, pagePath),
          inLanguage: 'en-GB',
          isPartOf: { '@id': `${baseUrl}/#website` },
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'TID Africa', path: '/africa/' },
          { name: 'Free Guide', path: pagePath },
        ]),
      ],
    },
  });

  return `<!doctype html>
<html lang="en-GB">
${head}
<body class="market-page market-africa">
  ${renderMarketHeader(site.name, 'TID Africa', '/africa/', '/africa/free-guide/', pagePath, 'africa')}

  <main id="main-content" class="market-guide-shell market-guide-shell--africa">
    <div class="container">
      <div class="featured-guide-box market-guide-box market-guide-box--africa">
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
          <span class="market-eyebrow market-eyebrow--africa">Free Guide &middot; TID Africa</span>
          <h1 class="market-guide-title">Want different things? Start talking without blame.</h1>
          <p class="market-guide-lead">The free Desire Discrepancy Guide for couples.</p>

          <p class="market-list-label">You will learn:</p>
          <ul class="check-list market-checklist">
            <li>
              <span class="check-list__dot market-check-dot">${checkSvg}</span>
              <span>why a difference in desire is not rejection</span>
            </li>
            <li>
              <span class="check-list__dot market-check-dot">${checkSvg}</span>
              <span>how the pressure and withdrawal loop works</span>
            </li>
            <li>
              <span class="check-list__dot market-check-dot">${checkSvg}</span>
              <span>words for opening the talk and saying no warmly</span>
            </li>
          </ul>

          ${renderBeehiivForm({
            formKey: 'africaFreeGuide',
            formsConfig: forms,
            apiForm: 'guide',
            market: 'africa',
            redirectUrl: '/africa/free-guide/thank-you/',
            buttonLabel: 'Get the guide',
            placeholder: 'Your email address',
            variant: 'dark',
            consentText:
              'I am 18 or over. Your email is stored for TID Africa. Unsubscribe any time. <a href="/privacy/">Privacy Policy</a>',
          })}
        </div>
      </div>
    </div>
  </main>

  ${renderMarketFooter('africa', '/africa/', '/africa/free-guide/')}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}

export function renderAfricaThankYouPage(data: SiteDataBundle): string {
  const { site } = data;
  const pagePath = '/africa/free-guide/thank-you/';
  const head = renderHead(site, {
    title: `Your guide is ready – TID Africa`,
    description: 'Download The Desire Discrepancy Guide from TID Africa.',
    path: pagePath,
    ogImagePath: '/og/africa.png',
    noindex: true,
  });

  return `<!doctype html>
<html lang="en-GB">
${head}
<body class="market-page market-africa">
  ${renderMarketHeader(site.name, 'TID Africa', '/africa/', '/africa/free-guide/', pagePath, 'africa')}

  <main id="main-content" class="market-thanks market-thanks--africa">
    <div class="container market-thanks__inner">
      <span class="market-eyebrow market-eyebrow--africa">TID Africa</span>
      <h1 class="market-hero__title">Your guide is ready.</h1>
      <p class="market-hero__sub">Thanks for signing up. Download it below.</p>
      <div class="market-thanks__actions">
        <a class="market-btn market-btn--primary" href="/guide/">
          <span>Download the Desire Discrepancy Guide</span>
          <span class="market-btn__circle" aria-hidden="true">${arrowUpRightSvg}</span>
        </a>
        <a class="market-text-link" href="/africa/">Back to TID Africa</a>
      </div>
    </div>
  </main>

  ${renderMarketFooter('africa', '/africa/', '/africa/free-guide/')}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}

/* ==========================================================================
   US PAGES (market="us")
   Strict palette: #080808 black, #F5F1E8 ivory, #FFE500 yellow (buttons only, never yellow text on ivory)
   US spelling throughout. Never mention the Africa guide.
   ========================================================================== */

export function renderUsHomePage(data: SiteDataBundle): string {
  const { site } = data;
  const pagePath = '/us/';
  const baseUrl = site.domain.replace(/\/+$/, '');
  const desc = buildSeoDescription(
    'A private, at-home way for couples to have the talks they often avoid—starting with sex, money, family boundaries, and the first year.'
  );

  const faqs = [
    { q: 'Is this counseling?', a: 'No, it is education.' },
    { q: 'Do we need to be engaged?', a: 'No.' },
    { q: 'Is it explicit?', a: 'No.' },
    { q: 'What if we disagree badly?', a: 'See a qualified counselor.' },
  ];

  const head = renderHead(site, {
    title: buildSeoTitle('TID US – Marry With Nothing Unsaid', site.name),
    description: desc,
    path: pagePath,
    ogImagePath: '/og/us.png',
    ogLocale: 'en_US',
    replaceDefaultKeywords: true,
    keywords: ['TID US', 'The Intimate Desk', 'before marriage conversations', 'premarital guide', 'sex and money talks', 'adults 18+'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: 'The Intimate Desk – US',
          description: desc,
          url: buildCanonicalUrl(site.domain, pagePath),
          inLanguage: 'en-US',
          isPartOf: { '@id': `${baseUrl}/#website` },
        },
        {
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'TID US', path: pagePath },
        ]),
      ],
    },
  });

  const cards = [
    { num: '01', title: 'The Sex Talk', body: 'Expectations, comfort, consent.' },
    { num: '02', title: 'Money on the Table', body: 'Debt, accounts, spending.' },
    { num: '03', title: 'Family Lines', body: 'In-laws, holidays, privacy.' },
    { num: '04', title: 'The First Year', body: 'Chores, conflict, time.' },
    { num: '05', title: 'Test Yourselves', body: 'Differences and possible dealbreakers.' },
  ];

  const cardsHtml = cards
    .map(
      (c) => `
      <article class="market-card market-card--us-ivory">
        <span class="market-card__num market-card__num--us">${c.num}</span>
        <h3 class="market-card__title">${c.title}</h3>
        <p class="market-card__body">${c.body}</p>
      </article>`
    )
    .join('');

  const faqHtml = faqs
    .map(
      (f) => `
      <details class="faq-item market-faq-item">
        <summary>
          <span>${f.q}</span>
          <span class="faq-item__icon" aria-hidden="true">${plusSvg}</span>
        </summary>
        <div class="faq-item__body"><p style="margin:0;">${f.a}</p></div>
      </details>`
    )
    .join('');

  return `<!doctype html>
<html lang="en-US">
${head}
<body class="market-page market-us">
  ${renderMarketHeader(site.name, 'TID US', '/us/', '/us/free-guide/', pagePath, 'us')}

  <main id="main-content">
    <section class="market-hero market-hero--us">
      <div class="container market-hero__single">
        <span class="market-eyebrow market-eyebrow--us-dark">TID US &middot; For adults 18+</span>
        <h1 class="market-hero__title market-hero__title--us">Marry with nothing unsaid.</h1>
        <p class="market-hero__sub market-hero__sub--us">
          A private, at-home way to have the talks couples often avoid, starting with sex and money.
        </p>
        <div class="market-hero__actions">
          <a class="market-btn market-btn--us-yellow" href="/us/free-guide/">
            <span>Get the free guide</span>
            <span class="market-btn__circle" aria-hidden="true">${arrowUpRightSvg}</span>
          </a>
        </div>
      </div>
    </section>

    <section class="market-band market-band--us-ivory">
      <div class="container">
        <p class="market-problem market-problem--us">
          You booked the venue. Have you talked about debt, sex, or whose mom gets a key?
        </p>
      </div>
    </section>

    <section class="market-band market-band--us-ivory market-band--tight-top">
      <div class="container">
        <span class="market-eyebrow market-eyebrow--us-ivory">The five talks</span>
        <h2 class="market-section-title market-section-title--us-ivory">Start before the wedding day.</h2>
        <div class="market-grid market-grid--us-five">
          ${cardsHtml}
        </div>
      </div>
    </section>

    <section class="market-band market-band--us-black">
      <div class="container market-method">
        <span class="market-eyebrow market-eyebrow--us-dark">How it works</span>
        <h2 class="market-method__line">Answer apart. Compare together. Agree one next step.</h2>
        <p class="market-method__note">Faith-friendly, without being a church course.</p>
      </div>
    </section>

    <section class="market-band market-band--us-ivory">
      <div class="container">
        <span class="market-eyebrow market-eyebrow--us-ivory">Coming soon</span>
        <h2 class="market-section-title market-section-title--us-ivory">Next editions.</h2>
        <div class="market-grid market-grid--2">
          <article class="market-card market-card--us-ivory">
            <span class="market-status market-status--us-ivory">Coming soon</span>
            <h3 class="market-card__title">Before I Do workbook</h3>
          </article>
          <article class="market-card market-card--us-ivory">
            <span class="market-status market-status--us-ivory">Coming soon</span>
            <h3 class="market-card__title">First-Year Kit</h3>
          </article>
        </div>
      </div>
    </section>

    <section class="market-band market-band--us-black">
      <div class="container" style="max-width: 860px;">
        <span class="market-eyebrow market-eyebrow--us-dark">FAQ</span>
        <h2 class="market-section-title market-section-title--light">Common questions.</h2>
        <div class="faq-list">${faqHtml}</div>
        <div style="margin-top: 2.25rem;">
          <a class="market-btn market-btn--us-yellow" href="/us/free-guide/">
            <span>Get the free guide</span>
            <span class="market-btn__circle" aria-hidden="true">${arrowUpRightSvg}</span>
          </a>
        </div>
      </div>
    </section>
  </main>

  ${renderMarketFooter('us', '/us/', '/us/free-guide/')}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}

export function renderUsFreeGuidePage(data: SiteDataBundle): string {
  const { site, forms } = data;
  const pagePath = '/us/free-guide/';
  const baseUrl = site.domain.replace(/\/+$/, '');
  const desc = buildSeoDescription(
    "A free guide to sex, money, family, roles and conflict before 'I do.' Questions to answer apart, words to open hard talks, and a difference-or-dealbreaker sheet."
  );
  const head = renderHead(site, {
    title: buildSeoTitle("5 Talks Before 'I Do' – TID US", site.name),
    description: desc,
    path: pagePath,
    ogImagePath: '/og/us-free-guide.png',
    ogLocale: 'en_US',
    replaceDefaultKeywords: true,
    keywords: ['TID US', 'The Intimate Desk', '5 talks to have before I do', 'premarital conversation guide', 'adults 18+'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: "5 talks to have before 'I do.' – TID US",
          description: desc,
          url: buildCanonicalUrl(site.domain, pagePath),
          inLanguage: 'en-US',
          isPartOf: { '@id': `${baseUrl}/#website` },
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'TID US', path: '/us/' },
          { name: 'Free Guide', path: pagePath },
        ]),
      ],
    },
  });

  return `<!doctype html>
<html lang="en-US">
${head}
<body class="market-page market-us">
  ${renderMarketHeader(site.name, 'TID US', '/us/', '/us/free-guide/', pagePath, 'us')}

  <main id="main-content" class="market-guide-shell market-guide-shell--us">
    <div class="container" style="max-width: 820px;">
      <div class="market-guide-box market-guide-box--us">
        <span class="market-eyebrow market-eyebrow--us-dark">Free Guide &middot; TID US</span>
        <h1 class="market-guide-title market-guide-title--us">5 talks to have before &lsquo;I do.&rsquo;</h1>
        <p class="market-guide-lead">A free guide to sex, money, family, roles and conflict.</p>

        <p class="market-list-label">You get:</p>
        <ul class="check-list market-checklist market-checklist--us">
          <li>
            <span class="check-list__dot">${checkSvg}</span>
            <span>questions to answer apart</span>
          </li>
          <li>
            <span class="check-list__dot">${checkSvg}</span>
            <span>words to open hard talks</span>
          </li>
          <li>
            <span class="check-list__dot">${checkSvg}</span>
            <span>a difference-or-dealbreaker sheet</span>
          </li>
        </ul>

        ${renderBeehiivForm({
          formKey: 'usFreeGuide',
          formsConfig: forms,
          apiForm: 'guide',
          market: 'us',
          redirectUrl: '/us/free-guide/thank-you/',
          buttonLabel: 'Get the free guide',
          placeholder: 'Your email address',
          variant: 'dark',
          consentText:
            'I am 18 or over. Your email is stored for TID US. Unsubscribe any time. <a href="/privacy/">Privacy Policy</a>',
        })}
      </div>
    </div>
  </main>

  ${renderMarketFooter('us', '/us/', '/us/free-guide/')}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}

export function renderUsThankYouPage(data: SiteDataBundle): string {
  const { site } = data;
  const pagePath = '/us/free-guide/thank-you/';
  const head = renderHead(site, {
    title: 'Your guide is ready – TID US',
    description: 'Next steps from TID US.',
    path: pagePath,
    ogImagePath: '/og/us.png',
    ogLocale: 'en_US',
    replaceDefaultKeywords: true,
    keywords: ['TID US', 'The Intimate Desk'],
    noindex: true,
  });

  return `<!doctype html>
<html lang="en-US">
${head}
<body class="market-page market-us">
  ${renderMarketHeader(site.name, 'TID US', '/us/', '/us/free-guide/', pagePath, 'us')}

  <main id="main-content" class="market-thanks market-thanks--us">
    <div class="container market-thanks__inner">
      <span class="market-eyebrow market-eyebrow--us-dark">TID US</span>
      <h1 class="market-hero__title market-hero__title--us">Your guide is ready.</h1>
      <p class="market-hero__sub market-hero__sub--us">
        Thanks for signing up. Check your inbox (and spam or promotions folder) for your free guide access from TID US. Choose one 20-minute slot this week to start the conversation.
      </p>
      <div class="market-thanks__actions">
        <a class="market-btn market-btn--us-yellow" href="/us/guide/">
          <span>Download 5 Talks Before I Do</span>
          <span class="market-btn__circle" aria-hidden="true">${arrowUpRightSvg}</span>
        </a>
        <a class="market-text-link market-text-link--us" href="/us/">Back to TID US</a>
      </div>
    </div>
  </main>

  ${renderMarketFooter('us', '/us/', '/us/free-guide/')}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}

export function renderUsGuideDownloadPage(data: SiteDataBundle): string {
  const { site } = data;
  const pagePath = '/us/guide/';
  const head = renderHead(site, {
    title: '5 Talks Before I Do – TID US',
    description: 'Download 5 Talks Before I Do from TID US.',
    path: pagePath,
    ogImagePath: '/og/us.png',
    ogLocale: 'en_US',
    replaceDefaultKeywords: true,
    keywords: ['TID US', 'The Intimate Desk', '5 talks before I do'],
    noindex: true,
  });

  return `<!doctype html>
<html lang="en-US">
${head}
<body class="market-page market-us">
  ${renderMarketHeader(site.name, 'TID US', '/us/', '/us/free-guide/', pagePath, 'us')}

  <main id="main-content" class="market-guide-shell market-guide-shell--us">
    <div class="container" style="max-width: 760px;">
      <div class="market-guide-box market-guide-box--us">
        <span class="market-eyebrow market-eyebrow--us-dark">Free Guide &middot; PDF</span>
        <h1 class="market-guide-title market-guide-title--us">5 Talks Before &lsquo;I Do&rsquo;</h1>
        <p class="market-guide-lead">Answer apart. Compare together. Agree one next step.</p>

        <div class="market-thanks__actions" style="justify-content: flex-start; margin-top: 2rem;">
          <a
            class="market-btn market-btn--us-yellow"
            href="/files/5-Talks-Before-I-Do.pdf"
            download="5-Talks-Before-I-Do.pdf"
          >
            <span>Download 5 Talks Before I Do</span>
            <span class="market-btn__circle" aria-hidden="true">${arrowUpRightSvg}</span>
          </a>
          <a class="market-text-link market-text-link--us" href="/us/">Back to TID US</a>
        </div>
      </div>
    </div>
  </main>

  ${renderMarketFooter('us', '/us/', '/us/free-guide/')}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}
