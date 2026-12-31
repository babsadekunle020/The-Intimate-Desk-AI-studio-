import type { ArticleItem, FormsConfig, GuideItem, Pillar, SiteConfig } from './contentLoader';
import { renderFooter } from './partials/footer';
import { renderBeehiivForm } from './partials/forms';
import { renderHeader } from './partials/header';
import { arrowUpRightSvg, BRAND_LOGO_PATH, checkSvg } from './partials/icons';
import { getActiveSocialUrls, renderHead } from './seo';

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
    title: 'Educational only',
    desc: 'Non-explicit, non-medical frameworks for adults 18+.',
  },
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
  const { site, forms } = data;

  const baseUrl = site.domain.replace(/\/+$/, '');
  const logoUrl = `${baseUrl}${BRAND_LOGO_PATH}`;
  const pageTitle = `${site.name} – Intimacy Guides, Scripts & Articles`;
  const pageDesc =
    'Calm, evidence-led intimacy guides, couples conversation scripts and sexual literacy exercises for adults 18+—without shame or misinformation.';

  const head = renderHead(site, {
    title: pageTitle,
    description: pageDesc,
    path: '/',
    ogImagePath: '/og/home.png',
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
          ...(getActiveSocialUrls(site.social).length > 0
            ? { sameAs: getActiveSocialUrls(site.social) }
            : {}),
          contactPoint: [
            {
              '@type': 'ContactPoint',
              contactType: 'editorial and general inquiries',
              email: site.contactEmail,
              availableLanguage: 'English',
              url: `${baseUrl}/contact/`,
            },
            {
              '@type': 'ContactPoint',
              contactType: 'customer support',
              email: 'support@theintimatedesk.com',
              availableLanguage: 'English',
              url: `${baseUrl}/contact/`,
            },
          ],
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
          inLanguage: 'en-GB',
          isPartOf: { '@id': `${baseUrl}/#website` },
          about: { '@id': `${baseUrl}/#organization` },
          primaryImageOfPage: {
            '@type': 'ImageObject',
            url: `${baseUrl}/og/home.png`,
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

  return `<!doctype html>
<html lang="en-GB">
${head}
<body>
  <div class="hero-veil" aria-hidden="true">
    <div class="desk-loader">
      <div class="desk-loader__surface"></div>
      <div class="desk-loader__vignette"></div>

      <div class="desk-loader__stage">
        <!-- Warm Desk Lamp Glow (from left) -->
        <div class="desk-loader__lamp-beam"></div>

        <!-- Desk Lamp (Left) -->
        <svg class="desk-loader__lamp" viewBox="0 0 120 180" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
          <defs>
            <linearGradient id="dl-brass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FFE500" />
              <stop offset="55%" stop-color="#FFE500" stop-opacity="0.72" />
              <stop offset="100%" stop-color="#1a1a1a" />
            </linearGradient>
            <linearGradient id="dl-shade" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#1a1a1a" />
              <stop offset="65%" stop-color="#0d0d0d" />
              <stop offset="100%" stop-color="#000000" />
            </linearGradient>
            <radialGradient id="dl-bulb" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#FFE500" />
              <stop offset="50%" stop-color="#FFE500" stop-opacity="0.65" />
              <stop offset="100%" stop-color="#FFE500" stop-opacity="0" />
            </radialGradient>
          </defs>
          <!-- Soft base shadow -->
          <ellipse cx="38" cy="158" rx="30" ry="7" fill="rgba(0,0,0,0.8)" />
          <!-- Weighted round base -->
          <ellipse cx="36" cy="154" rx="22" ry="6" fill="url(#dl-brass)" />
          <ellipse cx="36" cy="151" rx="20" ry="5" fill="#111111" />
          <!-- Articulated yellow-accent stem -->
          <path d="M36 151 L24 94 L62 48" stroke="url(#dl-brass)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="24" cy="94" r="4.5" fill="url(#dl-brass)" />
          <circle cx="62" cy="48" r="4" fill="url(#dl-brass)" />
          <!-- Angled lamp shade -->
          <path d="M50 42 Q76 34 98 54 L66 76 Q51 58 50 42 Z" fill="url(#dl-shade)" stroke="rgba(255,229,0,0.5)" stroke-width="1" />
          <!-- Inner glowing yellow bulb -->
          <ellipse cx="80" cy="64" rx="18" ry="8" transform="rotate(-33 80 64)" fill="url(#dl-bulb)" />
          <path d="M67 74 L97 54" stroke="#FFE500" stroke-width="1.2" opacity="0.85" />
        </svg>

        <!-- Open Diary (Centre) with self-turning page -->
        <div class="desk-loader__diary">
          <div class="desk-loader__shadow"></div>
          <svg class="desk-loader__book" viewBox="0 0 260 128" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
            <defs>
              <linearGradient id="dl-page-left" x1="130" y1="64" x2="20" y2="64" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#0a0a0a" />
                <stop offset="16%" stop-color="#141414" />
                <stop offset="86%" stop-color="#1a1a1a" />
                <stop offset="100%" stop-color="#111111" />
              </linearGradient>
              <linearGradient id="dl-page-right" x1="130" y1="64" x2="240" y2="64" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#0a0a0a" />
                <stop offset="18%" stop-color="#141414" />
                <stop offset="86%" stop-color="#1a1a1a" />
                <stop offset="100%" stop-color="#111111" />
              </linearGradient>
              <linearGradient id="dl-cover" x1="0" y1="18" x2="260" y2="118" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#111111" />
                <stop offset="50%" stop-color="#000000" />
                <stop offset="100%" stop-color="#0d0d0d" />
              </linearGradient>
              <linearGradient id="dl-spine" x1="121" y1="0" x2="139" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="rgba(0,0,0,0)" />
                <stop offset="50%" stop-color="rgba(0,0,0,0.65)" />
                <stop offset="100%" stop-color="rgba(0,0,0,0)" />
              </linearGradient>
            </defs>
            <!-- Matte black hardcover base -->
            <path d="M12 31 L124 23 Q130 22.5 136 23 L248 31 L254 104 Q190 99 130 107 Q70 99 6 104 Z" fill="url(#dl-cover)" stroke="rgba(255,229,0,0.32)" stroke-width="0.9" />
            <!-- Left open page -->
            <path d="M20 29 Q72 20 129 29 L129 100 Q72 91 15 99 Z" fill="url(#dl-page-left)" stroke="rgba(255,255,255,0.12)" stroke-width="0.8" />
            <!-- Right open page -->
            <path d="M240 29 Q188 20 131 29 L131 100 Q188 91 245 99 Z" fill="url(#dl-page-right)" stroke="rgba(255,255,255,0.12)" stroke-width="0.8" />
            <!-- Spine gutter -->
            <rect x="121" y="25" width="18" height="76" fill="url(#dl-spine)" />
            <line x1="130" y1="29" x2="130" y2="100" stroke="rgba(255,229,0,0.4)" stroke-width="1" />
            <!-- Title written clearly on left page -->
            <text x="74" y="54" text-anchor="middle" fill="#FFFFFF" font-family="Manrope, Arial, sans-serif" font-size="12.5" font-weight="700" letter-spacing="0.2">The Intimate</text>
            <text x="74" y="71" text-anchor="middle" fill="#FFE500" font-family="Manrope, Arial, sans-serif" font-size="15" font-weight="800" letter-spacing="0.3">Desk</text>
            <line x1="46" y1="79" x2="102" y2="79" stroke="#FFE500" stroke-width="1.4" stroke-linecap="round" opacity="0.9" />
            <!-- Delicate ruled lines on right page -->
            <g stroke="rgba(255,255,255,0.22)" stroke-width="1.1" stroke-linecap="round">
              <path d="M144 43 Q184 37 226 43" />
              <path d="M144 54 Q185 48 228 54" />
              <path d="M144 65 Q185 59 229 65" />
              <path d="M144 76 Q186 70 230 76" />
              <path d="M144 87 Q176 82 204 85" />
            </g>
            <!-- Pure yellow bookmark ribbon -->
            <path d="M130 29 L133.5 114 L129.5 110.5 L125.5 114 Z" fill="#FFE500" opacity="0.95" />
          </svg>

          <!-- Self-turning page in lamp light -->
          <div class="desk-loader__turning-page"></div>
        </div>

        <!-- Two Matte Black Mugs Side by Side (Right) with Soft Steam -->
        <div class="desk-loader__mugs">
          <svg class="desk-loader__steam desk-loader__steam--1" viewBox="0 0 28 56" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
            <path d="M14 52 C8 42, 20 34, 13 24 C7 14, 17 8, 12 2" stroke="rgba(255,229,0,0.45)" stroke-width="2.2" stroke-linecap="round" />
          </svg>
          <svg class="desk-loader__steam desk-loader__steam--2" viewBox="0 0 28 56" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
            <path d="M14 52 C19 41, 8 33, 15 22 C20 14, 10 8, 15 2" stroke="rgba(255,255,255,0.34)" stroke-width="2" stroke-linecap="round" />
          </svg>
          <svg class="desk-loader__mugs-svg" viewBox="0 0 118 80" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
            <defs>
              <linearGradient id="dl-mug-a" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#242424" />
                <stop offset="40%" stop-color="#141414" />
                <stop offset="100%" stop-color="#050505" />
              </linearGradient>
              <linearGradient id="dl-mug-b" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#1f1f1f" />
                <stop offset="42%" stop-color="#111111" />
                <stop offset="100%" stop-color="#040404" />
              </linearGradient>
            </defs>
            <!-- Soft contact shadows -->
            <ellipse cx="36" cy="68" rx="22" ry="6" fill="rgba(0,0,0,0.82)" />
            <ellipse cx="82" cy="69" rx="22" ry="6" fill="rgba(0,0,0,0.82)" />
            <!-- Left mug handle -->
            <path d="M19 36 C7 36, 7 57, 19 57" stroke="#242424" stroke-width="4.5" stroke-linecap="round" fill="none" />
            <!-- Left mug body -->
            <rect x="17" y="29" width="38" height="39" rx="5" fill="url(#dl-mug-a)" stroke="rgba(255,255,255,0.14)" stroke-width="0.9" />
            <ellipse cx="36" cy="29" rx="19" ry="5" fill="#1a1a1a" stroke="rgba(255,229,0,0.55)" stroke-width="1" />
            <ellipse cx="36" cy="30" rx="15.5" ry="3.6" fill="#000000" />
            <!-- Right mug handle -->
            <path d="M100 38 C112 38, 112 58, 100 58" stroke="#1f1f1f" stroke-width="4.5" stroke-linecap="round" fill="none" />
            <!-- Right mug body -->
            <rect x="63" y="31" width="38" height="38" rx="5" fill="url(#dl-mug-b)" stroke="rgba(255,255,255,0.14)" stroke-width="0.9" />
            <ellipse cx="82" cy="31" rx="19" ry="5" fill="#141414" stroke="rgba(255,255,255,0.22)" stroke-width="0.9" />
            <ellipse cx="82" cy="32" rx="15.5" ry="3.5" fill="#000000" />
          </svg>
        </div>
      </div>
    </div>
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
              alt="Illustrated AI host wearing a dark blazer over a black knit top"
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
            <span class="eyebrow-pill eyebrow-pill--solid">The Intimate Desk &middot; Digital Publishing</span>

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

    <div class="hero-caption">
      <div class="container">
        <p class="hero-caption__text">Our host is an illustrated AI character, not a real person.</p>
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
          <div class="book-stage">
            <div class="book-3d book-3d--cover">
              <img
                class="book-3d__cover-img"
                src="/assets/aistudio/TID_Desire_Discrepancy_Guide_Cover_bb336da8.png"
                alt="The Desire Discrepancy Guide cover"
                width="1191"
                height="1684"
                loading="lazy"
                decoding="async"
              />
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

            ${renderBeehiivForm({
              formKey: 'freeGuideChecklist',
              formsConfig: forms,
              apiForm: 'guide',
              buttonLabel: 'Send me the guide',
              placeholder: 'Enter your email address',
              variant: 'dark',
            })}
          </div>
        </div>
      </div>
    </section>

    <!-- 4. TEASER: NEWSLETTER -->
    <section id="newsletter" class="section reveal" style="padding-top: 0;" aria-labelledby="newsletter-heading">
      <div class="container">
        <div class="newsletter-band">
          <div>
            <span class="eyebrow-pill eyebrow-pill--ivory">Weekly Dispatch</span>
            <h2 id="newsletter-heading" style="margin-top: 1rem;">The Desk Brief</h2>
            <p class="newsletter-band__sub">
              One idea, one script and one sourced myth correction every Sunday.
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

  <!-- Mobile sticky bottom bar after hero -->
  <div class="mobile-sticky-cta" data-mobile-sticky data-visible="false">
    <a class="pill-cta pill-cta--compact mobile-sticky-cta__btn" href="/free-guide/">
      <span>Get the free guide</span>
      <span class="pill-cta__circle">${arrowUpRightSvg}</span>
    </a>
  </div>

  ${renderFooter(site, forms)}

  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
`;
}
