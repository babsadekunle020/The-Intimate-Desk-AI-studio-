import type { ArticleItem, FormsConfig, GuideItem, Pillar, SiteConfig } from './contentLoader';
import { renderFooter } from './partials/footer';
import { renderBeehiivForm } from './partials/forms';
import { renderHeader } from './partials/header';
import { arrowUpRightSvg, BRAND_LOGO_PATH, checkSvg, shieldSvg } from './partials/icons';
import { renderHead } from './seo';

export interface HomePageData {
  site: SiteConfig;
  pillars: Pillar[];
  forms: FormsConfig;
  guides: GuideItem[];
  articles: ArticleItem[];
}

const HURTS_TILES = [
  {
    number: '01',
    title: 'Different levels of desire',
    promise: 'Talk about frequency without turning one partner into the problem.',
    href: '/topics/communication-and-desire/',
  },
  {
    number: '02',
    title: 'After a fight',
    promise: 'Move from guarded silence back to emotional and physical safety.',
    href: '/guides/after-the-fight-repair-protocol/',
  },
  {
    number: '03',
    title: 'Feeling like roommates',
    promise: 'Rebuild small moments of warmth when daily logistics take over.',
    href: '/topics/couples-practical-exercises/',
  },
  {
    number: '04',
    title: 'Performance worry',
    promise: 'Step out of self-monitoring and understand responsive arousal.',
    href: '/topics/sexual-health-and-myth-busting/',
  },
  {
    number: '05',
    title: 'A new relationship',
    promise: 'Set expectations, boundaries, and health conversations early on.',
    href: '/topics/life-stage-intimacy/',
  },
  {
    number: '06',
    title: 'Before the wedding',
    promise: 'Have the honest intimacy conversations most couples skip.',
    href: '/topics/pleasure-literacy-and-anatomy/',
  },
];

const GLASS_COMMITMENTS = [
  {
    cls: 'glass-card--1',
    title: 'Evidence-led',
    desc: 'Sources shown clearly on every guide and essay.',
  },
  {
    cls: 'glass-card--2',
    title: 'Privately delivered',
    desc: 'Discreet billing, instant digital delivery.',
  },
  {
    cls: 'glass-card--3',
    title: 'Reviewed by professionals',
    desc: 'Reviewers to be added [Placeholder]',
  },
];

const TICKER_ITEMS = [
  'Desire discrepancy',
  'Conflict repair',
  'Pleasure literacy',
  'Performance calm',
  'Long-term intimacy',
  'Word-for-word scripts',
  'Private digital guides',
  'Adults 18+ educational desk',
];

function renderGlassCardsHtml(): string {
  return GLASS_COMMITMENTS.map(
    (card) => `
      <div class="glass-card ${card.cls}">
        <div class="glass-card__title">
          <span>${card.title}</span>
          <span class="glass-card__spark" aria-hidden="true"></span>
        </div>
        <p class="glass-card__desc">${card.desc}</p>
      </div>`
  ).join('');
}

export function renderHomeHtml(data: HomePageData): string {
  const { site, forms, articles } = data;
  const latestArticles = articles.slice(0, 3);

  const baseUrl = site.domain.replace(/\/+$/, '');
  const logoUrl = `${baseUrl}${BRAND_LOGO_PATH}`;
  const pageTitle = `${site.name} – Intimacy Guides, Scripts & Articles`;
  const pageDesc =
    'Calm, evidence-led intimacy guides, couples conversation scripts and sexual literacy exercises for adults 18+—without shame or misinformation.';

  const head = renderHead(site, {
    title: pageTitle,
    description: pageDesc,
    path: '/',
    ogImagePath: '/og/home.svg',
    keywords: [
      'intimacy guides for couples',
      'desire discrepancy',
      'couples conversation scripts',
      'relationship repair after arguments',
      'adult sexual literacy',
    ],
    preloadImages: [
      { href: '/assets/host-mobile.webp', media: '(max-width: 1023px)' },
      { href: '/assets/host-wide.webp', media: '(min-width: 1024px)' },
    ],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${baseUrl}/#organization`,
          name: site.name,
          alternateName: site.shortName,
          url: `${baseUrl}/`,
          logo: {
            '@type': 'ImageObject',
            url: logoUrl,
            width: 1254,
            height: 1254,
          },
          description: pageDesc,
          email: site.contactEmail,
          areaServed: ['GB', 'US', 'CA', 'AU', 'NG'],
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'reader support',
            email: site.contactEmail,
            url: `${baseUrl}/contact/`,
          },
        },
        {
          '@type': 'WebSite',
          '@id': `${baseUrl}/#website`,
          name: site.name,
          url: `${baseUrl}/`,
          description: pageDesc,
          inLanguage: 'en-GB',
          publisher: { '@id': `${baseUrl}/#organization` },
        },
        {
          '@type': 'WebPage',
          '@id': `${baseUrl}/#webpage`,
          url: `${baseUrl}/`,
          name: pageTitle,
          description: pageDesc,
          isPartOf: { '@id': `${baseUrl}/#website` },
          about: { '@id': `${baseUrl}/#organization` },
          primaryImageOfPage: {
            '@type': 'ImageObject',
            url: `${baseUrl}/og/home.svg`,
            width: 1200,
            height: 630,
          },
        },
      ],
    },
  });

  const hurtsHtml = HURTS_TILES.map(
    (tile) => `
      <a class="topic-tile" href="${tile.href}">
        <div>
          <span class="topic-tile__index">${tile.number}</span>
          <h3 class="topic-tile__title">${tile.title}</h3>
          <p class="topic-tile__promise">${tile.promise}</p>
        </div>
        <span class="topic-tile__foot">
          <span>Explore topic</span>
          <span class="topic-tile__arrow">${arrowUpRightSvg}</span>
        </span>
      </a>`
  ).join('');

  const journalHtml = latestArticles
    .map(
      (article) => `
      <article class="article-card">
        <div>
          <div class="article-card__meta">
            <span>${article.pillarName}</span>
            <span aria-hidden="true">&middot;</span>
            <span>${article.readingTime}</span>
          </div>
          <h3 class="article-card__title">${article.title}</h3>
          <p class="article-card__excerpt">${article.description}</p>
        </div>
        <a class="article-card__read" href="/journal/${article.slug}/">
          <span>Read</span>
          <span class="topic-tile__arrow">${arrowUpRightSvg}</span>
        </a>
      </article>`
    )
    .join('');

  const tickerGroup = TICKER_ITEMS.map(
    (item) => `<span class="ticker-item"><span>${item}</span><span class="ticker-dot" aria-hidden="true"></span></span>`
  ).join('');

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="hero-veil" aria-hidden="true">
    <span class="hero-veil__line"></span>
  </div>
  ${renderHeader(site, '/')}

  <main id="main-content">
    <!-- 1. FULL-SCREEN CINEMATIC HERO -->
    <section class="hero" aria-labelledby="hero-heading" data-hero-section>
      <div class="hero__glow" aria-hidden="true"></div>

      <div class="hero__media" aria-hidden="true">
        <div class="hero__motion-layer" data-hero-motion>
          <picture class="hero__picture">
            <source media="(min-width: 1024px)" srcset="/assets/host-wide.webp" width="1920" height="1080" />
            <img
              class="hero__portrait"
              src="/assets/host-mobile.webp"
              alt="AI-generated editorial host for The Intimate Desk"
              width="1280"
              height="1512"
              decoding="async"
              fetchpriority="high"
            />
          </picture>
        </div>
        <div class="hero__scrim"></div>
      </div>

      <div class="container hero__content">
        <div class="hero__inner">
          <div class="hero__primary" data-hero-text>
            <span class="eyebrow-pill">The Intimate Desk &middot; Digital Publishing</span>

            <h1 id="hero-heading" class="hero__title">
              <span class="hero__line-mask"><span class="hero__line hero__line--1">Intimacy</span></span>
              <span class="hero__line-mask"><span class="hero__line hero__line--2">without</span></span>
              <span class="hero__line-mask"><span class="hero__line hero__line--3"><span class="accent-italic">ignorance.</span></span></span>
            </h1>

            <p class="hero__sub">
              Calm, credible guides, scripts and exercises for adults—without shame.
            </p>

            <div class="hero__ctas">
              <a class="pill-cta" href="/free-guide/" data-magnetic>
                <span>Get the free guide</span>
                <span class="pill-cta__circle">${arrowUpRightSvg}</span>
              </a>
              <a class="ghost-cta" href="/guides/" data-magnetic>
                <span>Explore guides</span>
                <span class="ghost-cta__circle">${arrowUpRightSvg}</span>
              </a>
            </div>

            <nav class="hero__anchors" aria-label="On this page">
              <a href="#start-where-it-hurts">Topics</a>
              <span aria-hidden="true">&middot;</span>
              <a href="#free-guide">Free guide</a>
              <span aria-hidden="true">&middot;</span>
              <a href="#journal-preview">Journal</a>
              <span aria-hidden="true">&middot;</span>
              <a href="#newsletter">The Desk Brief</a>
            </nav>
          </div>

          <!-- Desktop bottom-left frosted cards (moved below fold on < 1024px) -->
          <div class="hero__desktop-cards" data-hero-cards>
            <div class="hero__glass-cluster" aria-label="Editorial commitments">
              ${renderGlassCardsHtml()}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- AI-generated host disclosure directly under hero image on both sizes -->
    <div class="ai-host-strip">
      <div class="container ai-host-strip__inner">
        <span>${site.hostCaption}</span>
        <span>${site.ageNotice}</span>
      </div>
    </div>

    <!-- Mobile / Tablet horizontal scroll glass cards below hero fold -->
    <section class="mobile-cards-band" aria-label="Editorial commitments">
      <div class="container">
        <div class="mobile-cards-rail">
          ${renderGlassCardsHtml()}
        </div>
      </div>
    </section>

    <!-- Discreet-billing & privacy trust bar -->
    <section class="trust-bar" aria-label="Discreet billing and privacy commitments">
      <div class="container">
        <div class="trust-bar__grid">
          <div class="trust-bar__item">
            <span class="trust-bar__icon" aria-hidden="true">${shieldSvg}</span>
            <span>Discreet billing descriptor</span>
          </div>
          <div class="trust-bar__item">
            <span class="trust-bar__icon" aria-hidden="true">${checkSvg}</span>
            <span>Instant private PDF delivery</span>
          </div>
          <div class="trust-bar__item">
            <span class="trust-bar__icon" aria-hidden="true">${shieldSvg}</span>
            <span>Zero third-party ad trackers</span>
          </div>
          <div class="trust-bar__item">
            <span class="trust-bar__icon" aria-hidden="true">${checkSvg}</span>
            <span>Educational only &middot; Adults 18+</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Topic Ticker -->
    <div class="ticker-band" data-ticker aria-label="Covered topics ticker">
      <div class="ticker-track">
        <div class="ticker-group">${tickerGroup}</div>
        <div class="ticker-group" aria-hidden="true">${tickerGroup}</div>
      </div>
    </div>

    <!-- 2. TEASER: START WHERE IT HURTS -->
    <section id="start-where-it-hurts" class="section reveal" aria-labelledby="hurts-heading">
      <div class="container">
        <div class="section-head-row">
          <div>
            <span class="eyebrow-pill">Start where it hurts</span>
            <h2 id="hurts-heading" class="section-heading">Find the conversation you have been avoiding.</h2>
          </div>
          <a class="ghost-cta" href="/topics/">
            <span>See all topics</span>
            <span class="ghost-cta__circle">${arrowUpRightSvg}</span>
          </a>
        </div>

        <div class="hurts-rail" role="region" aria-label="Common intimacy starting points">
          ${hurtsHtml}
        </div>
      </div>
    </section>

    <!-- 3. TEASER: FREE GUIDE -->
    <section id="free-guide" class="section reveal" style="padding-top: 0;" aria-labelledby="featured-guide-heading">
      <div class="container">
        <div class="featured-guide-box">
          <div class="book-stage" aria-hidden="true">
            <div class="book-3d">
              <div class="book-3d__brand">The Intimate Desk &middot; Free Edition</div>
              <div class="book-3d__title">The Desire Discrepancy Conversation Checklist</div>
              <div class="book-3d__foot">Workflow 01 &middot; Topic 11 &middot; Instant PDF</div>
            </div>
          </div>

          <div>
            <div class="section-head-row" style="margin-bottom: 0.5rem;">
              <span class="eyebrow-pill">Free Flagship Guide</span>
              <a class="ladder-card__link" href="/guides/">
                <span>See all guides</span>
                <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
            <h2 id="featured-guide-heading" class="section-heading">Start with one honest conversation.</h2>

            <ul class="check-list">
              <li>
                <span class="check-list__dot">${checkSvg}</span>
                <span>Three calm framing questions to ask before bringing desire up.</span>
              </li>
              <li>
                <span class="check-list__dot">${checkSvg}</span>
                <span>Word-for-word openers for both partners.</span>
              </li>
              <li>
                <span class="check-list__dot">${checkSvg}</span>
                <span>A five-minute weekly check-in structure with zero pressure.</span>
              </li>
            </ul>

            ${renderBeehiivForm({
              formKey: 'freeGuideChecklist',
              formsConfig: forms,
              buttonLabel: 'Send me the guide',
              placeholder: 'Enter your email address',
              variant: 'dark',
              consentText: 'By requesting this guide you confirm you are 18+ and agree to receive it by email.',
            })}
          </div>
        </div>
      </div>
    </section>

    <!-- 4. TEASER: JOURNAL PREVIEW -->
    <section id="journal-preview" class="section reveal" style="padding-top: 0;" aria-labelledby="journal-heading">
      <div class="container">
        <div class="section-head-row">
          <div>
            <span class="eyebrow-pill">The Journal</span>
            <h2 id="journal-heading" class="section-heading">Latest notes from the Desk.</h2>
          </div>
          <a class="ghost-cta" href="/journal/">
            <span>See all articles</span>
            <span class="ghost-cta__circle">${arrowUpRightSvg}</span>
          </a>
        </div>

        <div class="journal-grid">
          ${journalHtml}
        </div>
      </div>
    </section>

    <!-- 5. TEASER: NEWSLETTER -->
    <section id="newsletter" class="section reveal" style="padding-top: 0;" aria-labelledby="newsletter-heading">
      <div class="container">
        <div class="newsletter-band">
          <div>
            <span class="eyebrow-pill eyebrow-pill--ivory">Weekly Dispatch</span>
            <h2 id="newsletter-heading" style="margin-top: 1rem;">The Desk Brief. One idea, one script, every week.</h2>
            <p class="newsletter-band__sub">
              Short, calm reading for Thursday mornings. Private by default.
            </p>
            <p style="margin: 1rem 0 0;">
              <a href="/newsletter/" style="font-weight: 700; text-decoration: underline; text-underline-offset: 4px; color: var(--black);">
                See all issues &rarr;
              </a>
            </p>
          </div>

          <div>
            ${renderBeehiivForm({
              formKey: 'deskBriefNewsletter',
              formsConfig: forms,
              buttonLabel: 'Subscribe',
              placeholder: 'Your email address',
              variant: 'light',
              consentText: 'For adults 18+. Unsubscribe whenever you wish.',
            })}
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Mobile sticky bottom bar after hero -->
  <div class="mobile-sticky-cta" data-mobile-sticky data-visible="false">
    <a class="pill-cta pill-cta--compact mobile-sticky-cta__btn" href="/free-guide/">
      <span>Get the free guide</span>
      <span class="pill-cta__circle">${arrowUpRightSvg}</span>
    </a>
  </div>

  ${renderFooter(site)}

  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
`;
}
