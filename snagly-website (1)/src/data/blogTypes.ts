export type BlogCategory =
  | 'Capture & Chrome'
  | 'Formats & Streaming'
  | 'Trim, Crop & Audio'
  | 'Workflow & Fixes';

export type InteractiveToolId =
  | 'chrome-workflow'
  | 'container-lab'
  | 'stream-pipeline'
  | 'quality-calculator'
  | 'trim-crop-simulator'
  | 'subtitle-inspector'
  | 'troubleshooter-lab'
  | 'vault-organizer';

export interface ArticleTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface ArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  orderedSteps?: string[];
  table?: ArticleTable;
  note?: {
    title: string;
    body: string;
  };
}

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface BlogArticle {
  index: number;
  slug: string;
  title: string;
  seoTitle: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  metaDescription: string;
  category: BlogCategory;
  publishedAt: string;
  updatedAt: string;
  readingTimeMinutes: number;
  excerpt: string;
  keyTakeaways: string[];
  quickFacts: { label: string; value: string }[];
  interactiveTool: InteractiveToolId;
  interactiveToolTitle: string;
  interactiveToolCaption: string;
  sections: ArticleSection[];
  faqs: ArticleFaq[];
  relatedSlugs: string[];
}
