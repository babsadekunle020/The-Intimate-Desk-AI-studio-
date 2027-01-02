import fs from 'node:fs';
import path from 'node:path';
import { loadSiteData } from './contentLoader';
import { writeOgImages, type OgCardSpec } from './ogGenerator';
import { renderHomeHtml } from './renderHome';
import { renderFeeds } from './routeHelpers';
import { renderFreeGuidePage, renderFreeGuideThankYouPage, renderGuideDownloadPage } from './pages/renderFreeGuide';
import { renderGuideDetailPage, renderGuidesIndexPage } from './pages/renderGuides';
import { JOURNAL_PAGE_SIZE, renderArticleDetailPage, renderJournalIndexPage } from './pages/renderJournal';
import { LEGAL_PAGES, render404Page, renderLegalPage } from './pages/renderLegalAnd404';
import { renderAboutPage, renderNewsletterPage } from './pages/renderNewsletterAndAbout';
import { renderScriptDetailPage, renderScriptsIndexPage } from './pages/renderScripts';
import { renderTopicPillarPage, renderTopicsIndexPage } from './pages/renderTopics';
import { renderNewsletterThanksPage, renderWaitlistThanksPage } from './pages/renderThanks';
import { renderWaitingListPage } from './pages/renderWaitingList';
import {
  renderAfricaFreeGuidePage,
  renderAfricaHomePage,
  renderAfricaThankYouPage,
  renderUsFreeGuidePage,
  renderUsGuideDownloadPage,
  renderUsHomePage,
  renderUsThankYouPage,
} from './pages/renderMarkets';

export interface BuiltStaticSite {
  pages: Map<string, string>;
  ogSpecs: OgCardSpec[];
  sitemapXml: string;
  rssXml: string;
  robotsTxt: string;
}

export function buildAllStaticPages(rootDir: string, isProdBuild: boolean): BuiltStaticSite {
  const data = loadSiteData(rootDir, isProdBuild);
  const pages = new Map<string, string>();
  const ogSpecs: OgCardSpec[] = [
    { filename: 'home.png', eyebrow: 'The Intimate Desk', title: 'Intimacy without ignorance.' },
    { filename: 'guides.png', eyebrow: 'Guides & Editions', title: 'Calm, structured guides for adults.' },
    { filename: 'topics.png', eyebrow: 'Five Workflows', title: 'Five workflows. Thirty practical topics.' },
    { filename: 'journal.png', eyebrow: 'The Journal', title: 'Evidence-led notes from the Desk.' },
    { filename: 'scripts.png', eyebrow: 'Script Library', title: 'Word-for-word scripts for hard talks.' },
    { filename: 'newsletter.png', eyebrow: 'The Desk Brief', title: 'One idea, one script and one sourced myth correction every Sunday.' },
    { filename: 'about.png', eyebrow: 'About The Desk', title: 'We teach understanding, not shame.' },
    { filename: 'contact.png', eyebrow: 'Contact The Desk', title: 'Editorial & reader support.' },
    { filename: 'waiting-list.png', eyebrow: 'Early Access', title: 'The Desire Discrepancy Truce System.' },
    { filename: 'privacy.png', eyebrow: 'Privacy-First', title: 'Privacy Policy.' },
    { filename: 'terms.png', eyebrow: 'Adults 18+', title: 'Terms of Use.' },
    { filename: 'disclaimer.png', eyebrow: 'Editorial Scope', title: 'Educational & Non-Medical Disclaimer.' },
    { filename: 'refunds.png', eyebrow: 'Billing & Access', title: 'Refunds & Billing.' },
    { filename: 'africa.png', eyebrow: 'TID Africa', title: 'When you want different amounts of closeness.' },
    { filename: 'africa-free-guide.png', eyebrow: 'TID Africa · Free Guide', title: 'Want different things? Start talking without blame.' },
    { filename: 'us.png', eyebrow: 'TID US', title: 'Marry with nothing unsaid.' },
    { filename: 'us-free-guide.png', eyebrow: 'TID US · Free Guide', title: "5 talks to have before 'I do.'" },
  ];

  // 1. Home
  pages.set('/', renderHomeHtml(data));

  // 2. Free Guide & Thank You
  const flagshipFree = data.freeGuides[0];
  if (flagshipFree) {
    pages.set('/free-guide/', renderFreeGuidePage(data, flagshipFree, '/free-guide/'));
    ogSpecs.push({
      filename: `free-guide-${flagshipFree.slug}.png`,
      eyebrow: 'Free Guide',
      title: flagshipFree.title,
    });
  }
  data.freeGuides.forEach((fg) => {
    const fgPath = `/free-guide/${fg.slug}/`;
    pages.set(fgPath, renderFreeGuidePage(data, fg, fgPath));
    ogSpecs.push({
      filename: `free-guide-${fg.slug}.png`,
      eyebrow: 'Free Guide',
      title: fg.title,
    });
  });
  pages.set('/free-guide/thank-you/', renderFreeGuideThankYouPage(data));
  pages.set('/guide/', renderGuideDownloadPage(data));

  // 3. Guides Index & Detail Pages (draft items excluded when isProdBuild === true)
  pages.set('/guides/', renderGuidesIndexPage(data));
  data.guides.forEach((guide) => {
    pages.set(`/guides/${guide.slug}/`, renderGuideDetailPage(data, guide));
    ogSpecs.push({
      filename: `guide-${guide.slug}.png`,
      eyebrow: `${guide.priceDisplay} · ${guide.pillarName}`,
      title: guide.title,
    });
  });

  // 4. Topics & Pillar Hubs
  pages.set('/topics/', renderTopicsIndexPage(data));
  data.pillars.forEach((pillar) => {
    pages.set(`/topics/${pillar.slug}/`, renderTopicPillarPage(data, pillar));
    ogSpecs.push({
      filename: `topic-${pillar.slug}.png`,
      eyebrow: `Workflow 0${pillar.number}`,
      title: pillar.name,
    });
  });

  // 5. Journal Index, Pagination & Articles
  const totalJournalPages = Math.max(1, Math.ceil(data.articles.length / JOURNAL_PAGE_SIZE));
  pages.set('/journal/', renderJournalIndexPage(data, 1));
  for (let p = 2; p <= totalJournalPages; p += 1) {
    pages.set(`/journal/page/${p}/`, renderJournalIndexPage(data, p));
  }
  data.articles.forEach((article) => {
    pages.set(`/journal/${article.slug}/`, renderArticleDetailPage(data, article));
    ogSpecs.push({
      filename: `journal-${article.slug}.png`,
      eyebrow: article.pillarName,
      title: article.title,
    });
  });

  // 6. Scripts Library & Single Script Pages
  pages.set('/scripts/', renderScriptsIndexPage(data));
  data.scripts.forEach((script) => {
    pages.set(`/scripts/${script.slug}/`, renderScriptDetailPage(data, script));
    ogSpecs.push({
      filename: `script-${script.slug}.png`,
      eyebrow: `Script · Gap ${String(script.gapNumber).padStart(2, '0')}`,
      title: script.title,
    });
  });

  // 7. Newsletter, About, Waiting List & Confirmation Pages
  pages.set('/newsletter/', renderNewsletterPage(data));
  pages.set('/newsletter-thanks/', renderNewsletterThanksPage(data));
  pages.set('/about/', renderAboutPage(data));
  pages.set('/waiting-list/', renderWaitingListPage(data));
  pages.set('/waitlist-thanks/', renderWaitlistThanksPage(data));

  // 8. Legal Pages
  LEGAL_PAGES.forEach((spec) => {
    pages.set(`/${spec.slug}/`, renderLegalPage(data, spec));
  });

  // 8b. Market Pages (/africa/ & /us/)
  pages.set('/africa/', renderAfricaHomePage(data));
  pages.set('/africa/free-guide/', renderAfricaFreeGuidePage(data));
  pages.set('/africa/free-guide/thank-you/', renderAfricaThankYouPage(data));
  pages.set('/us/', renderUsHomePage(data));
  pages.set('/us/free-guide/', renderUsFreeGuidePage(data));
  pages.set('/us/free-guide/thank-you/', renderUsThankYouPage(data));
  pages.set('/us/guide/', renderUsGuideDownloadPage(data));

  // 9. 404
  pages.set('/404.html', render404Page(data));

  const { sitemapXml, rssXml, robotsTxt } = renderFeeds(data, Array.from(pages.keys()));
  return { pages, ogSpecs, sitemapXml, rssXml, robotsTxt };
}

export function emitStaticBundleToDist(rootDir: string, distDir: string): void {
  const builtIndexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(builtIndexPath)) return;

  const builtIndexHtml = fs.readFileSync(builtIndexPath, 'utf8');
  const assetLinks = builtIndexHtml.match(/<link rel="stylesheet"[^>]+>/g)?.join('\n  ') || '';
  const moduleScripts =
    builtIndexHtml.match(/<script type="module"[^>]+><\/script>/g)?.join('\n  ') || '';

  const site = buildAllStaticPages(rootDir, true);

  site.pages.forEach((rawHtml, routePath) => {
    if (routePath === '/') return; // Already built by Vite into dist/index.html

    let finalHtml = rawHtml.replace(
      '<link rel="stylesheet" href="/src/styles/global.css" />',
      assetLinks
    );
    finalHtml = finalHtml.replace(
      '<script type="module" src="/src/main.tsx"></script>',
      moduleScripts
    );

    const outPath =
      routePath === '/404.html'
        ? path.join(distDir, '404.html')
        : path.join(distDir, routePath.replace(/^\/+/, ''), 'index.html');

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, finalHtml, 'utf8');
  });

  writeOgImages(distDir, site.ogSpecs);
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), site.sitemapXml, 'utf8');
  fs.writeFileSync(path.join(distDir, 'rss.xml'), site.rssXml, 'utf8');
  fs.writeFileSync(path.join(distDir, 'robots.txt'), site.robotsTxt, 'utf8');
}
