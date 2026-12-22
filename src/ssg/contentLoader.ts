import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import {
  assertValidGap,
  assertValidPillar,
  type ArticleSchema,
  type FreeGuideSchema,
  type GuideSchema,
  type NewsletterIssueSchema,
  type ScriptSchema,
} from './schema';

export interface Pillar {
  number: number;
  slug: string;
  name: string;
  summary: string;
}

export interface Gap {
  number: number;
  slug: string;
  name: string;
  pillar: number;
}

export interface SiteConfig {
  name: string;
  shortName: string;
  tagline: string;
  domain: string;
  locale: string;
  contactEmail: string;
  discreetBillingDescriptor: string;
  ageNotice: string;
  nonMedicalNotice: string;
  hostImage: string;
  hostImageWidth: number;
  hostImageHeight: number;
  nav: Array<{ label: string; href: string }>;
  social?: {
    x?: string;
    whatsapp?: string;
    tiktok?: string;
  };
  primaryCta: { label: string; href: string };
  footerLinks: Array<{ label: string; href: string }>;
  footerSitemap: Array<{ title: string; links: Array<{ label: string; href: string }> }>;
}

export interface FormEntryConfig {
  formId: string;
  source: string;
  gapNumber: number;
  subscribeUrl: string;
  beehiivTag: string;
}

export interface FormsConfig {
  mode: 'native' | 'embed' | 'link';
  native: {
    endpoint: string;
    apiKeyEnvName: string;
    publicationIdEnvName: string;
    publicationIdPlaceholder: string;
  };
  embed: {
    containerSelector: string;
    embedScriptUrlPlaceholder: string;
  };
  link: {
    thankYouPath: string;
    defaultSubscribeUrl: string;
  };
  forms: Record<string, FormEntryConfig>;
}

export interface GuideItem extends GuideSchema {
  pillarName: string;
  bodyMarkdown: string;
}

export interface ArticleItem extends ArticleSchema {
  pillarName: string;
  bodyMarkdown: string;
}

export interface NewsletterIssueItem extends NewsletterIssueSchema {
  pillarName: string;
  bodyMarkdown: string;
}

function readJson<T>(rootDir: string, relativePath: string): T {
  const fullPath = path.join(rootDir, relativePath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8')) as T;
}

export function loadSiteData(rootDir: string, isProdBuild: boolean) {
  const site = readJson<SiteConfig>(rootDir, 'data/site.json');
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || '';
  const envOrigin = (
    process.env.SITE_URL ||
    process.env.APP_URL ||
    (vercelHost ? `https://${vercelHost}` : '')
  ).trim();
  if (/^https?:\/\/.+/i.test(envOrigin) && !envOrigin.includes('MY_APP_URL')) {
    site.domain = envOrigin.replace(/\/+$/, '');
  }
  const pillars = readJson<Pillar[]>(rootDir, 'data/pillars.json');
  const gaps = readJson<Gap[]>(rootDir, 'data/gaps.json');
  const forms = readJson<FormsConfig>(rootDir, 'config/forms.json');
  const freeGuides = readJson<FreeGuideSchema[]>(rootDir, 'content/free-guides/free-guides.json');
  const rawScripts = readJson<ScriptSchema[]>(rootDir, 'content/scripts/scripts.json');

  const pillarBySlug = new Map(pillars.map((p) => [p.slug, p]));

  const scripts: ScriptSchema[] = rawScripts.map((s) => ({
    ...s,
    pillar: assertValidPillar(s.pillar, `script:${s.slug}`),
    gapNumber: assertValidGap(Number(s.gapNumber), `script:${s.slug}`),
  }));

  const guidesDir = path.join(rootDir, 'content/guides');
  const guideFiles = fs.existsSync(guidesDir)
    ? fs.readdirSync(guidesDir).filter((f) => f.endsWith('.md'))
    : [];

  const guides: GuideItem[] = guideFiles
    .map((file) => {
      const raw = fs.readFileSync(path.join(guidesDir, file), 'utf8');
      const { data, content } = matter(raw);
      const slug = String(data.slug || file.replace(/\.md$/, ''));
      const pillar = assertValidPillar(String(data.pillar || 'communication-and-desire'), `guide:${slug}`);
      const pillarMatch = pillarBySlug.get(pillar);

      const gapsList = Array.isArray(data.gaps)
        ? data.gaps.map((g) => assertValidGap(Number(g), `guide:${slug}`))
        : [11];

      return {
        title: String(data.title || ''),
        slug,
        subtitle: String(data.subtitle || ''),
        outcomeHeadline: String(data.outcomeHeadline || data.subtitle || data.title || ''),
        productType: (data.productType || 'guide') as GuideSchema['productType'],
        pillar,
        pillarName: pillarMatch ? pillarMatch.name : pillar,
        gaps: gapsList,
        priceAmount: Number(data.priceAmount || 0),
        priceDisplay: String(data.priceDisplay || 'Free'),
        foundingPriceDisplay: data.foundingPriceDisplay ? String(data.foundingPriceDisplay) : undefined,
        status: (data.status || 'coming-soon') as GuideSchema['status'],
        launchDate: String(data.launchDate || ''),
        pages: String(data.pages || ''),
        whoItIsFor: Array.isArray(data.whoItIsFor) ? data.whoItIsFor.map(String) : [],
        whatIsInside: Array.isArray(data.whatIsInside) ? data.whatIsInside.map(String) : [],
        samplePages: Array.isArray(data.samplePages)
          ? data.samplePages.map((sp: { title?: string; excerpt?: string }) => ({
              title: String(sp.title || 'Sample excerpt'),
              excerpt: String(sp.excerpt || ''),
            }))
          : [
              {
                title: 'Sample excerpt [Placeholder]',
                excerpt: 'Preview pages will be added here ahead of launch.',
              },
            ],
        reviewer: String(data.reviewer || 'The Intimate Desk'),
        faq: Array.isArray(data.faq)
          ? data.faq.map((f: { question?: string; answer?: string }) => ({
              question: String(f.question || ''),
              answer: String(f.answer || ''),
            }))
          : [],
        guaranteeText: String(
          data.guaranteeText || 'Discreet billing and instant digital delivery. Educational resource only.'
        ),
        checkoutLink: String(data.checkoutLink || ''),
        waitlistFormId: String(data.waitlistFormId || 'freeGuideChecklist'),
        draft: Boolean(data.draft),
        bodyMarkdown: content.trim(),
      };
    })
    .filter((guide) => !(isProdBuild && guide.draft));

  const articlesDir = path.join(rootDir, 'content/articles');
  const articleFiles = fs.existsSync(articlesDir)
    ? fs.readdirSync(articlesDir).filter((f) => f.endsWith('.md'))
    : [];

  const articles: ArticleItem[] = articleFiles
    .map((file) => {
      const raw = fs.readFileSync(path.join(articlesDir, file), 'utf8');
      const { data, content } = matter(raw);
      const slug = String(data.slug || file.replace(/\.md$/, ''));
      const pillar = assertValidPillar(String(data.pillar || 'communication-and-desire'), `article:${slug}`);
      const gapNumber = assertValidGap(Number(data.gapNumber || 1), `article:${slug}`);
      const pillarMatch = pillarBySlug.get(pillar);

      return {
        title: String(data.title || ''),
        slug,
        description: String(data.description || ''),
        pillar,
        pillarName: pillarMatch ? pillarMatch.name : pillar,
        gapNumber,
        publishedDate: String(data.publishedDate || '2026-12-01'),
        updatedDate: data.updatedDate ? String(data.updatedDate) : undefined,
        reviewerName: data.reviewerName ? String(data.reviewerName) : undefined,
        reviewerCredentials: data.reviewerCredentials ? String(data.reviewerCredentials) : undefined,
        sources: Array.isArray(data.sources) ? data.sources : [],
        readingTime: String(data.readingTime || '5 min read'),
        relatedGuide: String(data.relatedGuide || ''),
        ctaType: (data.ctaType || 'free-guide') as ArticleSchema['ctaType'],
        coverImage: data.coverImage ? String(data.coverImage) : undefined,
        keyTakeaways: Array.isArray(data.keyTakeaways) ? data.keyTakeaways.map(String) : [],
        status: (data.status || 'draft') as ArticleSchema['status'],
        bodyMarkdown: content.trim(),
      };
    })
    .filter((article) => article.status === 'published')
    .sort((a, b) => (a.publishedDate < b.publishedDate ? 1 : -1));

  const newsletterDir = path.join(rootDir, 'content/newsletter');
  const newsletterFiles = fs.existsSync(newsletterDir)
    ? fs.readdirSync(newsletterDir).filter((f) => f.endsWith('.md'))
    : [];

  const newsletterIssues: NewsletterIssueItem[] = newsletterFiles
    .map((file) => {
      const raw = fs.readFileSync(path.join(newsletterDir, file), 'utf8');
      const { data, content } = matter(raw);
      const slug = String(data.slug || file.replace(/\.md$/, ''));
      const pillar = assertValidPillar(String(data.pillar || 'communication-and-desire'), `newsletter:${slug}`);
      const pillarMatch = pillarBySlug.get(pillar);
      return {
        slug,
        issueNumber: Number(data.issueNumber || 1),
        title: String(data.title || ''),
        publishedDate: String(data.publishedDate || '2026-12-01'),
        summary: String(data.summary || ''),
        pillar,
        pillarName: pillarMatch ? pillarMatch.name : pillar,
        status: (data.status || 'published') as NewsletterIssueSchema['status'],
        bodyMarkdown: content.trim(),
      };
    })
    .filter((item) => item.status === 'published')
    .sort((a, b) => b.issueNumber - a.issueNumber);

  return {
    site,
    pillars,
    gaps,
    forms,
    freeGuides,
    scripts,
    guides,
    articles,
    newsletterIssues,
  };
}

export type SiteDataBundle = ReturnType<typeof loadSiteData>;
