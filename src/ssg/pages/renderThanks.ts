import type { SiteDataBundle } from '../contentLoader';
import { renderFooter } from '../partials/footer';
import { renderHeader } from '../partials/header';
import { arrowUpRightSvg } from '../partials/icons';
import { renderHead } from '../seo';

export function renderNewsletterThanksPage(data: SiteDataBundle): string {
  const { site, forms } = data;
  const pagePath = '/newsletter-thanks/';

  const head = renderHead(site, {
    title: `You are subscribed – ${site.name}`,
    description: 'Confirmation that you are subscribed to The Desk Brief.',
    path: pagePath,
    ogImagePath: '/og/newsletter.svg',
    noindex: true,
  });

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/newsletter/')}

  <main id="main-content" class="inner-hero" style="min-height: 76vh;">
    <div class="container" style="max-width: 820px;">
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="/">Home</a><span aria-hidden="true">/</span>
        <a href="/newsletter/">Newsletter</a><span aria-hidden="true">/</span>
        <span>Thank you</span>
      </nav>
      <span class="eyebrow-pill" style="margin-top: 1rem;">Subscribed</span>
      <h1 class="inner-hero__title">You are on the list for The Desk Brief.</h1>
      <p class="inner-hero__lead">
        Next step: look out for your first issue on Sunday—one calm idea, one script, and one sourced myth correction. You can unsubscribe in one click at any time.
      </p>

      <div style="margin-top: 2rem; display: flex; flex-wrap: wrap; gap: 1rem; align-items: center;">
        <a class="pill-cta" href="/">
          <span>Return home</span>
          <span class="pill-cta__circle">${arrowUpRightSvg}</span>
        </a>
        <a class="ghost-cta" href="/free-guide/">
          <span>Get the free guide</span>
          <span class="ghost-cta__circle">${arrowUpRightSvg}</span>
        </a>
      </div>
    </div>
  </main>

  ${renderFooter(site, forms)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}

export function renderWaitlistThanksPage(data: SiteDataBundle): string {
  const { site, forms } = data;
  const pagePath = '/waitlist-thanks/';

  const head = renderHead(site, {
    title: `You are on the waiting list – ${site.name}`,
    description: 'Confirmation that you are on the waiting list for The Desire Discrepancy Truce System.',
    path: pagePath,
    ogImagePath: '/og/guides.svg',
    noindex: true,
  });

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/waiting-list/')}

  <main id="main-content" class="inner-hero" style="min-height: 76vh;">
    <div class="container" style="max-width: 820px;">
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="/">Home</a><span aria-hidden="true">/</span>
        <a href="/waiting-list/">Waiting list</a><span aria-hidden="true">/</span>
        <span>Thank you</span>
      </nav>
      <span class="eyebrow-pill" style="margin-top: 1rem;">On the waiting list</span>
      <h1 class="inner-hero__title">We will email you when it opens.</h1>
      <p class="inner-hero__lead">
        Next step: nothing to do today. We will send you one email when <em>The Desire Discrepancy Truce System</em> opens. While you wait, you can read our free guide or head back home.
      </p>

      <div style="margin-top: 2rem; display: flex; flex-wrap: wrap; gap: 1rem; align-items: center;">
        <a class="pill-cta" href="/">
          <span>Return home</span>
          <span class="pill-cta__circle">${arrowUpRightSvg}</span>
        </a>
        <a class="ghost-cta" href="/free-guide/">
          <span>Get the free guide</span>
          <span class="ghost-cta__circle">${arrowUpRightSvg}</span>
        </a>
      </div>
    </div>
  </main>

  ${renderFooter(site, forms)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}
