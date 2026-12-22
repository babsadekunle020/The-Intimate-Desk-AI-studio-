import type { SiteDataBundle } from '../contentLoader';
import { renderFooter } from '../partials/footer';
import { renderHeader } from '../partials/header';
import { arrowUpRightSvg, BRAND_LOGO_PATH, plusSvg, renderSocialLinks } from '../partials/icons';
import {
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildSeoDescription,
  buildSeoTitle,
  getActiveSocialUrls,
  renderHead,
} from '../seo';

export interface LegalPageSpec {
  slug: 'privacy' | 'terms' | 'disclaimer' | 'refunds' | 'contact';
  title: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  ogImagePath: string;
  eyebrow: string;
  lead: string;
  sections: Array<{ heading: string; body: string }>;
}

const CONTACT_FAQS = [
  {
    question: 'What can I email The Intimate Desk about?',
    answer:
      'Use hello@theintimatedesk.com for general questions, editorial feedback, or press enquiries, and support@theintimatedesk.com for help downloading a guide or managing your email preferences.',
  },
  {
    question: 'How quickly do you reply to messages?',
    answer:
      'We read every message privately and reply within two working days. We never share your email address with third parties.',
  },
  {
    question: 'Can you give medical, clinical, or therapy advice by email?',
    answer:
      'No. The Intimate Desk is an educational publisher for adults 18+, not a clinical or therapeutic service. Please do not send personal health or medical details by email.',
  },
  {
    question: 'Where can I get the free guide or unsubscribe from emails?',
    answer:
      'You can request The Desire Discrepancy Guide at theintimatedesk.com/free-guide/ and unsubscribe from The Desk Brief in one click using the link at the bottom of any issue.',
  },
];

export const LEGAL_PAGES: LegalPageSpec[] = [
  {
    slug: 'privacy',
    title: 'Privacy Policy',
    seoTitle: 'Privacy Policy – Minimal Data & No Trackers',
    seoDescription:
      'Read how The Intimate Desk protects reader privacy with minimal email collection, cookieless analytics, zero ad trackers, and one-click unsubscribe.',
    keywords: ['The Intimate Desk privacy policy', 'privacy-first publishing', 'no ad trackers', 'reader privacy'],
    ogImagePath: '/og/privacy.svg',
    eyebrow: 'Privacy-First Publishing',
    lead: '[Placeholder — replace after legal review] How The Intimate Desk handles minimal email and analytics data.',
    sections: [
      {
        heading: 'Minimal data collection [Placeholder]',
        body: 'We collect only the email address you voluntarily submit to receive guides or The Desk Brief newsletter. We do not run third-party advertising trackers or behavioural profiling pixels.',
      },
      {
        heading: 'Analytics and newsletter delivery [Placeholder]',
        body: 'Site traffic is measured exclusively via privacy-friendly, cookieless Cloudflare Web Analytics. Email delivery is handled via Beehiiv under your explicit subscription request.',
      },
      {
        heading: 'Your rights [Placeholder]',
        body: 'You may unsubscribe in one click or request deletion of your email record at any time via the contact address listed on /contact/.',
      },
    ],
  },
  {
    slug: 'terms',
    title: 'Terms of Use',
    seoTitle: 'Terms of Use – Adults 18+ Digital Publishing',
    seoDescription:
      'Review the Terms of Use for The Intimate Desk, covering 18+ readership requirements, personal licensing of guides and scripts, and publishing terms.',
    keywords: ['The Intimate Desk terms of use', 'adults 18+ terms', 'digital guide licensing'],
    ogImagePath: '/og/terms.svg',
    eyebrow: 'Adults 18+ & Publishing Terms',
    lead: '[Placeholder — replace after legal review] Terms governing access to The Intimate Desk website and digital editions.',
    sections: [
      {
        heading: 'For adults aged 18 and over [Placeholder]',
        body: 'This website and its digital publications are intended strictly for adults aged 18+ (or the age of majority in your jurisdiction). By using this site, you confirm you meet this requirement.',
      },
      {
        heading: 'Intellectual property [Placeholder]',
        body: 'All guides, scripts, workbooks, and editorial articles are licensed for personal, non-commercial use by the purchaser unless an explicit practitioner licence is granted.',
      },
    ],
  },
  {
    slug: 'disclaimer',
    title: 'Educational & Non-Medical Disclaimer',
    seoTitle: 'Non-Medical Disclaimer – Educational Scope',
    seoDescription:
      'Understand the educational scope of The Intimate Desk. Our guides and scripts are non-explicit, non-medical resources for adults 18+, not therapy.',
    keywords: ['non-medical disclaimer', 'educational intimacy guides', 'editorial scope'],
    ogImagePath: '/og/disclaimer.svg',
    eyebrow: 'Editorial Scope',
    lead: '[Placeholder — replace after legal review] Clear boundaries around what our educational guides cover—and what they do not.',
    sections: [
      {
        heading: 'Not medical, clinical, or therapeutic advice [Placeholder]',
        body: 'The Intimate Desk publishes educational frameworks on communication and sexual literacy. Nothing on this website or in our digital editions constitutes medical diagnosis, clinical treatment, or psychotherapy.',
      },
    ],
  },
  {
    slug: 'refunds',
    title: 'Refunds & Billing',
    seoTitle: 'Refunds & Billing – Guide Availability',
    seoDescription:
      'Check current availability, discreet billing, and refund policies at The Intimate Desk. All published guides are free today while paid editions prepare for launch.',
    keywords: ['refunds and billing', 'discreet billing', 'The Intimate Desk guides'],
    ogImagePath: '/og/refunds.svg',
    eyebrow: 'Billing & Access',
    lead: 'Our guides are free today. Paid products are not on sale yet. When they launch, this page will explain billing, delivery, and refunds.',
    sections: [
      {
        heading: 'Current availability',
        body: 'Our guides are free today. Paid products are not on sale yet. When they launch, this page will explain billing, delivery, and refunds.',
      },
    ],
  },
  {
    slug: 'contact',
    title: 'Contact the Desk',
    seoTitle: 'Contact The Intimate Desk – Support & Press',
    seoDescription:
      'Email The Intimate Desk for editorial feedback, press enquiries, or help downloading a guide. Private replies within two working days. Adults 18+.',
    keywords: [
      'contact The Intimate Desk',
      'The Intimate Desk support',
      'editorial enquiries',
      'guide download help',
      'press contact',
    ],
    ogImagePath: '/og/contact.svg',
    eyebrow: 'Reader & Editorial Support',
    lead: 'We reply within two working days. Please do not send medical or health details by email.',
    sections: [],
  },
];

export function renderLegalPage(data: SiteDataBundle, spec: LegalPageSpec): string {
  const { site, forms } = data;
  const pagePath = `/${spec.slug}/`;
  const baseUrl = site.domain.replace(/\/+$/, '');
  const canonicalUrl = buildCanonicalUrl(site.domain, pagePath);
  const activeSocials = getActiveSocialUrls(site.social);

  const jsonLdGraph: Array<Record<string, unknown>> =
    spec.slug === 'contact'
      ? [
          {
            '@type': 'ContactPage',
            '@id': `${canonicalUrl}#contactpage`,
            name: spec.title,
            description: spec.seoDescription,
            url: canonicalUrl,
            inLanguage: 'en-GB',
            isPartOf: { '@id': `${baseUrl}/#website` },
            mainEntity: { '@id': `${baseUrl}/#organization` },
            primaryImageOfPage: {
              '@type': 'ImageObject',
              url: `${baseUrl}${spec.ogImagePath}`,
              width: 1200,
              height: 630,
            },
          },
          {
            '@type': 'Organization',
            '@id': `${baseUrl}/#organization`,
            name: site.name,
            url: `${baseUrl}/`,
            logo: {
              '@type': 'ImageObject',
              url: `${baseUrl}${BRAND_LOGO_PATH}`,
              width: 1254,
              height: 1254,
            },
            email: site.contactEmail,
            ...(activeSocials.length > 0 ? { sameAs: activeSocials } : {}),
            contactPoint: [
              {
                '@type': 'ContactPoint',
                contactType: 'editorial and general inquiries',
                email: 'hello@theintimatedesk.com',
                availableLanguage: 'English',
                url: canonicalUrl,
              },
              {
                '@type': 'ContactPoint',
                contactType: 'customer support',
                email: 'support@theintimatedesk.com',
                availableLanguage: 'English',
                url: canonicalUrl,
              },
            ],
          },
          {
            '@type': 'FAQPage',
            mainEntity: CONTACT_FAQS.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
          buildBreadcrumbJsonLd(site.domain, [
            { name: 'Home', path: '/' },
            { name: 'Contact', path: pagePath },
          ]),
        ]
      : [
          {
            '@type': 'WebPage',
            '@id': `${canonicalUrl}#webpage`,
            name: spec.title,
            description: spec.seoDescription,
            url: canonicalUrl,
            inLanguage: 'en-GB',
            isPartOf: { '@id': `${baseUrl}/#website` },
            primaryImageOfPage: {
              '@type': 'ImageObject',
              url: `${baseUrl}${spec.ogImagePath}`,
              width: 1200,
              height: 630,
            },
          },
          buildBreadcrumbJsonLd(site.domain, [
            { name: 'Home', path: '/' },
            { name: spec.title, path: pagePath },
          ]),
        ];

  const head = renderHead(site, {
    title: buildSeoTitle(spec.seoTitle, site.name),
    description: buildSeoDescription(spec.seoDescription),
    path: pagePath,
    ogImagePath: spec.ogImagePath,
    keywords: spec.keywords,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': jsonLdGraph,
    },
  });

  const sectionsHtml = spec.sections
    .map(
      (sec) => `
      <h2>${sec.heading}</h2>
      <p>${sec.body}</p>`
    )
    .join('');

  const contactFaqHtml = CONTACT_FAQS.map(
    (faq) => `
          <details class="faq-item">
            <summary>
              <span>${faq.question}</span>
              <span class="faq-item__icon" aria-hidden="true">${plusSvg}</span>
            </summary>
            <div class="faq-item__body"><p style="margin:0;">${faq.answer}</p></div>
          </details>`
  ).join('');

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, pagePath)}

  <main id="main-content">
    <section class="inner-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span>${spec.title}</span>
        </nav>
        <span class="eyebrow-pill" style="margin-top: 1rem;">${spec.eyebrow}</span>
        <h1 class="inner-hero__title">${spec.title}</h1>
        <p class="inner-hero__lead">${spec.lead}</p>
      </div>
    </section>

    <section class="section">
      <div class="container legal-body">
        ${
          spec.slug === 'contact'
            ? `
        <div class="contact-email-grid">
          <div class="contact-email-card">
            <span class="eyebrow-pill">General questions</span>
            <h2 style="margin-top: 1rem;">
              <a class="contact-email-card__link" href="mailto:hello@theintimatedesk.com">hello@theintimatedesk.com</a>
            </h2>
            <p style="margin: 0.5rem 0 1.25rem; color: var(--text-muted-dark);">For general questions, editorial feedback, or press enquiries.</p>
            <button type="button" class="ghost-cta ghost-cta--compact" data-copy-text="hello@theintimatedesk.com">
              <span>Copy email</span>
            </button>
          </div>

          <div class="contact-email-card">
            <span class="eyebrow-pill">Help &amp; support</span>
            <h2 style="margin-top: 1rem;">
              <a class="contact-email-card__link" href="mailto:support@theintimatedesk.com">support@theintimatedesk.com</a>
            </h2>
            <p style="margin: 0.5rem 0 1.25rem; color: var(--text-muted-dark);">For help downloading a guide or managing your email preferences.</p>
            <button type="button" class="ghost-cta ghost-cta--compact" data-copy-text="support@theintimatedesk.com">
              <span>Copy email</span>
            </button>
          </div>
        </div>

        <p style="margin-top: 2rem; color: var(--text-muted-dark); font-size: 1rem;">
          We reply within two working days. Please do not send medical or health details by email.
          Review our <a href="/disclaimer/" style="color: var(--yellow); text-decoration: underline; text-underline-offset: 3px;">non-medical disclaimer</a>
          or <a href="/privacy/" style="color: var(--yellow); text-decoration: underline; text-underline-offset: 3px;">privacy policy</a> for details.
        </p>

        <div class="social-contact-section">
          <h2 class="social-contact-section__title">Connect with the Desk</h2>
          <p class="social-contact-section__lead">
            Reach out by email or follow our official channels below.
          </p>
          ${renderSocialLinks(site.contactEmail, site.social, 'labeled')}
        </div>

        <div class="social-contact-section">
          <h2 class="social-contact-section__title">Before you write</h2>
          <div class="faq-list" style="margin-top: 1.25rem;">
            ${contactFaqHtml}
          </div>
        </div>`
            : sectionsHtml
        }
      </div>
    </section>
  </main>

  ${renderFooter(site, forms)}
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;
}

export function render404Page(data: SiteDataBundle): string {
  const { site, forms } = data;
  const head = renderHead(site, {
    title: `Page not found – ${site.name}`,
    description: 'The page you requested could not be found.',
    path: '/404.html',
    ogImagePath: '/og/home.svg',
    noindex: true,
  });

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="film-grain" aria-hidden="true"></div>
  ${renderHeader(site, '/404.html')}

  <main id="main-content" class="inner-hero" style="min-height: 78vh; display: flex; align-items: center;">
    <div class="container">
      <nav class="breadcrumbs" aria-label="Breadcrumb" style="margin-bottom: 1rem;">
        <a href="/">Home</a><span aria-hidden="true">/</span><span>404</span>
      </nav>
      <span class="eyebrow-pill">404</span>
      <h1 class="inner-hero__title">This page is not on the desk.</h1>
      <p class="inner-hero__lead">
        The address may have moved, or it does not exist yet. Start from the homepage or explore our guides.
      </p>
      <div style="margin-top: 2rem; display: flex; flex-wrap: wrap; gap: 0.85rem;">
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
