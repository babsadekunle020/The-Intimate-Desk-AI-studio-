import type { SiteDataBundle } from '../contentLoader';
import { renderFooter } from '../partials/footer';
import { renderBeehiivForm } from '../partials/forms';
import { renderHeader } from '../partials/header';
import { buildBreadcrumbJsonLd, buildCanonicalUrl, buildSeoDescription, buildSeoTitle, renderHead } from '../seo';

export function renderNewsletterPage(data: SiteDataBundle): string {
  const { site, forms, newsletterIssues } = data;
  const pagePath = '/newsletter/';

  const head = renderHead(site, {
    title: buildSeoTitle('The Desk Brief Weekly Newsletter', site.name),
    description: buildSeoDescription(
      'Subscribe to The Desk Brief: one calm idea and one word-for-word intimacy script every Thursday for adults 18+, with zero trackers.'
    ),
    path: pagePath,
    ogImagePath: '/og/newsletter.svg',
    keywords: ['The Desk Brief', 'intimacy newsletter', 'weekly relationship scripts'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: `The Desk Brief – ${site.name}`,
          url: buildCanonicalUrl(site.domain, pagePath),
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'Newsletter', path: pagePath },
        ]),
      ],
    },
  });

  const archiveHtml = newsletterIssues
    .map(
      (issue) => `
      <article class="guide-card">
        <div>
          <span class="eyebrow-pill">Issue ${String(issue.issueNumber).padStart(2, '0')} &middot; ${issue.publishedDate}</span>
          <h3 style="margin-top: 0.9rem; font-size: 1.35rem;">${issue.title}</h3>
          <p style="margin: 0.55rem 0 0; color: var(--text-muted-dark);">${issue.summary}</p>
        </div>
        <span style="font-size: 0.82rem; color: var(--text-subtle-dark);">${issue.pillarName}</span>
      </article>`
    )
    .join('');

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/newsletter/')}

  <main id="main-content">
    <section class="inner-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span>Newsletter</span>
        </nav>

        <div class="newsletter-band" style="margin-top: 2rem;">
          <div>
            <span class="eyebrow-pill eyebrow-pill--ivory">The Desk Brief</span>
            <h1 style="margin-top: 1rem; font-size: clamp(2.1rem, 4.4vw, 3.6rem); line-height: 1.02; color: var(--black);">
              One idea, one script, every week.
            </h1>
            <p class="newsletter-band__sub">
              Published every Thursday for adults 18+. Calm, evidence-led reading with zero third-party ad trackers.
            </p>
          </div>
          <div>
            ${renderBeehiivForm({
              formKey: 'deskBriefNewsletter',
              formsConfig: forms,
              buttonLabel: 'Subscribe',
              placeholder: 'Your email address',
              variant: 'light',
              consentText: 'For adults 18+. Unsubscribe in one click.',
            })}
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <span class="eyebrow-pill">Archive</span>
        <h2 class="section-heading">Past dispatches [Placeholders].</h2>
        <div class="guide-grid">${archiveHtml}</div>
      </div>
    </section>
  </main>

  ${renderFooter(site)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}

export function renderAboutPage(data: SiteDataBundle): string {
  const { site } = data;
  const pagePath = '/about/';

  const head = renderHead(site, {
    title: buildSeoTitle('About The Intimate Desk – Standards & Mission', site.name),
    description: buildSeoDescription(
      'Learn about The Intimate Desk educational philosophy, evidence-led review standards, privacy-first publishing, and AI host notice for adults 18+.'
    ),
    path: pagePath,
    ogImagePath: '/og/about.svg',
    keywords: ['About The Intimate Desk', 'editorial review standards', 'intimacy publishing house'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'AboutPage',
          name: `About ${site.name}`,
          url: buildCanonicalUrl(site.domain, pagePath),
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'About', path: pagePath },
        ]),
      ],
    },
  });

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/about/')}

  <main id="main-content">
    <section class="inner-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span>About</span>
        </nav>
        <h1 class="inner-hero__title">Intimacy without ignorance.</h1>
        <p class="inner-hero__lead">
          The Intimate Desk is an independent digital publishing house for adults 18+. We pair emotional communication with practical sexual literacy—without shame, misinformation, or explicit imagery.
        </p>
      </div>
    </section>

    <section class="section section--ivory">
      <div class="container">
        <span class="eyebrow-pill eyebrow-pill--ivory">Philosophy</span>
        <h2 class="philosophy__statement">Technique without communication is incomplete. Communication without literacy is unsatisfying.</h2>
        <div class="philosophy__pillars">
          <div class="philosophy__col">
            <h3>Brand, not persona</h3>
            <p>We publish as an editorial desk rather than a personal influencer brand, keeping the focus on clear frameworks and cited research.</p>
          </div>
          <div class="philosophy__col">
            <h3>Educational, not medical</h3>
            <p>We never diagnose, prescribe, or offer clinical therapy. Readers seeking medical care should consult a qualified clinician.</p>
          </div>
          <div class="philosophy__col">
            <h3>Privacy-first</h3>
            <p>We collect minimal data, run zero third-party ad trackers, and design every page to be calm and discreet on mobile.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container product-split">
        <div class="hero__portrait-wrap" data-host-wrap style="border-radius: var(--radius-card-lg); border: 1px solid var(--border-dark); min-height: 360px; overflow: hidden; background: #080808; position: relative; opacity: 1; transform: none; animation: none;">
          <picture>
            <source media="(min-width: 1024px)" srcset="/assets/host-wide.webp" width="1920" height="1080" />
            <img
              class="hero__portrait hero__portrait--card"
              src="/assets/host-mobile.webp"
              alt="AI-generated editorial host for The Intimate Desk"
              width="1280"
              height="1512"
              loading="lazy"
              decoding="async"
              onerror="this.style.display='none';this.closest('[data-host-wrap]').classList.add('is-missing');"
            />
          </picture>
          <p style="position:absolute; left:1rem; right:1rem; bottom:0.85rem; margin:0; font-size:0.74rem; color:rgba(247,245,240,0.72); z-index:4;">${site.hostCaption}</p>
          <div class="hero__silhouette-placeholder" aria-hidden="true">
            <div class="hero__silhouette-rim"></div>
            <svg class="hero__silhouette-svg" viewBox="0 0 320 420" fill="none" aria-hidden="true" style="max-height: 320px;">
              <path d="M160 44c34 0 58 26 58 61 0 28-14 52-33 62 4 17 14 27 36 36 38 15 67 45 73 102l10 115H16l10-115c6-57 35-87 73-102 22-9 32-19 36-36-19-10-33-34-33-62 0-35 24-61 58-61Z" fill="#161616" stroke="#FFE500" stroke-opacity="0.55" stroke-width="2"/>
            </svg>
            <span class="hero__silhouette-label" style="bottom: 1.5rem;">host-wide.webp / host-mobile.webp</span>
          </div>
        </div>

        <div>
          <span class="eyebrow-pill">Standards &amp; Review</span>
          <h2 class="section-heading">How we review what we publish.</h2>
          <p style="margin-top: 1rem; color: var(--text-muted-dark);">
            Every guide and long-form article follows a four-stage process: structured literature research with visible sources, specialist review (reviewers to be added [Placeholder]), readability editing for real-world couples, and scheduled date-stamped updates.
          </p>
          <p style="margin-top: 1rem; color: var(--text-muted-dark);">
            No clinical or medical credentials are implied for our editorial team or host. Reviewers with verifiable credentials will be credited explicitly once appointed.
          </p>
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
