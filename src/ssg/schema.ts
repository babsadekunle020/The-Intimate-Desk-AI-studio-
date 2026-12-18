export type PillarSlug =
  | 'communication-and-desire'
  | 'pleasure-literacy-and-anatomy'
  | 'sexual-health-and-myth-busting'
  | 'life-stage-intimacy'
  | 'couples-practical-exercises';

export const VALID_PILLARS: readonly PillarSlug[] = [
  'communication-and-desire',
  'pleasure-literacy-and-anatomy',
  'sexual-health-and-myth-busting',
  'life-stage-intimacy',
  'couples-practical-exercises',
] as const;

export interface SourceReference {
  title: string;
  publisherOrAuthor: string;
  year?: number;
  url?: string;
}

export interface ArticleSchema {
  title: string;
  slug: string;
  description: string;
  pillar: PillarSlug;
  gapNumber: number;
  publishedDate: string;
  updatedDate?: string;
  reviewerName?: string;
  reviewerCredentials?: string;
  sources: SourceReference[];
  readingTime: string;
  relatedGuide: string;
  ctaType: 'free-guide' | 'guide' | 'waitlist' | 'newsletter';
  coverImage?: string;
  keyTakeaways: string[];
  status: 'draft' | 'published';
}

export interface GuideFaqItem {
  question: string;
  answer: string;
}

export interface SamplePageItem {
  title: string;
  excerpt: string;
}

export interface GuideSchema {
  title: string;
  slug: string;
  subtitle: string;
  outcomeHeadline: string;
  productType: 'free-guide' | 'guide' | 'bundle' | 'membership' | 'deck' | 'audio';
  pillar: PillarSlug;
  gaps: number[];
  priceAmount: number;
  priceDisplay: string;
  foundingPriceDisplay?: string;
  status: 'coming-soon' | 'waiting-list' | 'on-sale';
  launchDate: string;
  pages: string;
  whoItIsFor: string[];
  whatIsInside: string[];
  samplePages: SamplePageItem[];
  reviewer: string;
  faq: GuideFaqItem[];
  guaranteeText: string;
  checkoutLink: string;
  waitlistFormId: string;
  draft: boolean;
}

export interface FreeGuideSchema {
  slug: string;
  title: string;
  outcome: string;
  bullets: string[];
  cover: {
    badge: string;
    title: string;
    footer: string;
  };
  formId: string;
  nextStepSlug?: string;
  gapNumber: number;
}

export interface ScriptSchema {
  slug: string;
  title: string;
  situation: string;
  scriptText: string;
  whenToUse: string;
  whatToAvoid: string;
  pillar: PillarSlug;
  gapNumber: number;
  relatedGuide: string;
}

export interface NewsletterIssueSchema {
  slug: string;
  issueNumber: number;
  title: string;
  publishedDate: string;
  summary: string;
  pillar: PillarSlug;
  status: 'draft' | 'published';
}

export function assertValidPillar(value: string, context: string): PillarSlug {
  if ((VALID_PILLARS as readonly string[]).includes(value)) {
    return value as PillarSlug;
  }
  throw new Error(`[Content Schema] Invalid pillar "${value}" in ${context}`);
}

export function assertValidGap(value: number, context: string): number {
  if (Number.isInteger(value) && value >= 1 && value <= 30) {
    return value;
  }
  throw new Error(`[Content Schema] Invalid gapNumber "${value}" in ${context}. Must be 1..30.`);
}
