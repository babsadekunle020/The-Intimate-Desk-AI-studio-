import type { SiteDataBundle } from '../contentLoader';
import { renderFooter } from '../partials/footer';
import { renderBeehiivForm } from '../partials/forms';
import { renderHeader } from '../partials/header';
import {
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildSeoDescription,
  buildSeoTitle,
  getActiveSocialUrls,
  renderHead,
} from '../seo';

export function renderNewsletterPage(data: SiteDataBundle): string {
  const { site, forms } = data;
  const pagePath = '/newsletter/';

  const baseUrl = site.domain.replace(/\/+$/, '');
  const newsletterDesc = buildSeoDescription(
    'One idea, one script and one sourced myth correction every Sunday for adults 18+. Subscribe to The Desk Brief from The Intimate Desk.'
  );
  const head = renderHead(site, {
    title: buildSeoTitle('The Desk Brief Newsletter', site.name),
    description: newsletterDesc,
    path: pagePath,
    ogImagePath: '/og/newsletter.svg',
    keywords: ['The Desk Brief', 'intimacy newsletter', 'Sunday relationship scripts', 'couples email newsletter'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: `The Desk Brief – ${site.name}`,
          description: newsletterDesc,
          url: buildCanonicalUrl(site.domain, pagePath),
          inLanguage: 'en-GB',
          isPartOf: { '@id': `${baseUrl}/#website` },
          mainEntity: {
            '@type': 'CreativeWorkSeries',
            name: 'The Desk Brief',
            description: 'Weekly Sunday email featuring one idea, one script, and one sourced myth correction.',
            publisher: { '@id': `${baseUrl}/#organization` },
            inLanguage: 'en-GB',
          },
        },
        buildBreadcrumbJsonLd(site.domain, [
          { name: 'Home', path: '/' },
          { name: 'Newsletter', path: pagePath },
        ]),
      ],
    },
  });

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/newsletter/')}

  <main id="main-content">
    <section class="inner-hero" style="min-height: 76vh; display: flex; align-items: center;">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span>Newsletter</span>
        </nav>

        <div class="newsletter-band" style="margin-top: 2rem;">
          <div>
            <span class="eyebrow-pill eyebrow-pill--ivory">Newsletter</span>
            <h1 style="margin-top: 1rem; font-size: clamp(2.25rem, 4.6vw, 3.8rem); line-height: 1.02; color: var(--black);">
              The Desk Brief
            </h1>
            <p class="newsletter-band__sub">
              One idea, one script and one sourced myth correction every Sunday
            </p>
          </div>
          <div>
            ${renderBeehiivForm({
              formKey: 'deskBriefNewsletter',
              formsConfig: forms,
              apiForm: 'newsletter',
              buttonLabel: 'Subscribe',
              placeholder: 'Your email address',
              variant: 'light',
            })}
          </div>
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

export function renderAboutPage(data: SiteDataBundle): string {
  const { site } = data;
  const pagePath = '/about/';

  const baseUrl = site.domain.replace(/\/+$/, '');
  const activeSocials = getActiveSocialUrls(site.social);
  const aboutDesc = buildSeoDescription(
    'An independent publisher for adults 18+ creating calm, educational, non-explicit, non-medical intimacy guides and scripts with sources shown.'
  );
  const head = renderHead(site, {
    title: buildSeoTitle('About The Intimate Desk – Independent Publisher', site.name),
    description: aboutDesc,
    path: pagePath,
    ogImagePath: '/og/about.svg',
    keywords: ['About The Intimate Desk', 'independent publisher', 'intimacy education', 'editorial standards'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'AboutPage',
          name: `About ${site.name}`,
          description: aboutDesc,
          url: buildCanonicalUrl(site.domain, pagePath),
          inLanguage: 'en-GB',
          isPartOf: { '@id': `${baseUrl}/#website` },
          mainEntity: {
            '@type': 'Organization',
            '@id': `${baseUrl}/#organization`,
            name: site.name,
            url: `${baseUrl}/`,
            email: site.contactEmail,
            ...(activeSocials.length > 0 ? { sameAs: activeSocials } : {}),
          },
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
          A calm, independent digital publishing house for adults 18+.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="about-sections-grid">
          <article class="about-section-card">
            <span class="topic-tile__index">01</span>
            <h2>Why The Intimate Desk exists</h2>
            <p>
              Intimacy without ignorance. Most advice is either too vague to help or too noisy to trust. We write quiet, practical guides and scripts so adults can have clearer conversations about closeness without shame or guesswork.
            </p>
          </article>

          <article class="about-section-card">
            <span class="topic-tile__index">02</span>
            <h2>Our standards</h2>
            <p>
              Everything we publish is educational, non-explicit, and non-medical. We show our sources clearly so you can check where ideas come from, and we write strictly for adults aged 18 and over.
            </p>
          </article>

          <article class="about-section-card">
            <span class="topic-tile__index">03</span>
            <h2>Who we are</h2>
            <p>
              The Intimate Desk is an independent publisher focused on clear language and reader privacy. Our host is an illustrated AI character, not a real person.
            </p>
          </article>

          <article class="about-section-card">
            <span class="topic-tile__index">04</span>
            <h2>What we are not</h2>
            <p>
              We are not therapy and we do not provide medical advice, diagnosis, or treatment. If you need clinical care or personal health support, please speak with a qualified professional.
            </p>
          </article>
        </div>
      </div>
    </section>
  </main>

  ${renderFooter(site, data.forms)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}
