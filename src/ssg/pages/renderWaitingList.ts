import type { SiteDataBundle } from '../contentLoader';
import { renderFooter } from '../partials/footer';
import { renderBeehiivForm } from '../partials/forms';
import { renderHeader } from '../partials/header';
import { arrowUpRightSvg } from '../partials/icons';
import { buildBreadcrumbJsonLd, buildCanonicalUrl, buildSeoDescription, buildSeoTitle, renderHead } from '../seo';

export function renderWaitingListPage(data: SiteDataBundle): string {
  const { site, forms } = data;
  const pagePath = '/waiting-list/';

  const baseUrl = site.domain.replace(/\/+$/, '');
  const waitlistDesc = buildSeoDescription(
    'Join the waiting list for The Desire Discrepancy Truce System and upcoming guides from The Intimate Desk. One calm email when new editions open.'
  );
  const head = renderHead(site, {
    title: buildSeoTitle('Join the Waiting List', site.name),
    description: waitlistDesc,
    path: pagePath,
    ogImagePath: '/og/waiting-list.svg',
    keywords: [
      'The Desire Discrepancy Truce System',
      'waiting list',
      'upcoming intimacy guides',
      'The Intimate Desk',
    ],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: `Waiting List – ${site.name}`,
          description: waitlistDesc,
          url: buildCanonicalUrl(site.domain, pagePath),
          inLanguage: 'en-GB',
          isPartOf: { '@id': `${baseUrl}/#website` },
          about: {
            '@type': 'Product',
            name: 'The Desire Discrepancy Truce System',
            brand: { '@type': 'Brand', name: site.name },
            offers: {
              '@type': 'Offer',
              availability: 'https://schema.org/PreSale',
              url: buildCanonicalUrl(site.domain, pagePath),
            },
          },
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'Waiting list', path: pagePath },
        ]),
      ],
    },
  });

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/waiting-list/')}

  <main id="main-content">
    <section class="inner-hero">
      <div class="container" style="max-width: 820px;">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span>Waiting list</span>
        </nav>
        <span class="eyebrow-pill" style="margin-top: 1rem;">Early Access</span>
        <h1 class="inner-hero__title">The Desire Discrepancy Truce System</h1>
        <p class="inner-hero__lead">
          Leave your email and we will send one message when <em>The Desire Discrepancy Truce System</em> opens. While you wait, you can read <em>The Desire Discrepancy Guide</em> for free.
        </p>

        <div class="waitlist-panel">
          <p class="waitlist-panel__label">Notify me when The Desire Discrepancy Truce System opens.</p>
          ${renderBeehiivForm({
            formKey: 'truceSystemWaitlist',
            formsConfig: forms,
            apiForm: 'waitlist',
            redirectUrl: '/waitlist-thanks/',
            buttonLabel: 'Join the waiting list',
            placeholder: 'Your email address',
            variant: 'dark',
          })}
        </div>

        <div style="margin-top: 2rem;">
          <a class="ghost-cta" href="/free-guide/">
            <span>Get the free guide now</span>
            <span class="ghost-cta__circle">${arrowUpRightSvg}</span>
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
