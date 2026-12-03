import { BLOG_ARTICLES_PART_1 } from './blogArticlesPart1';
import { BLOG_ARTICLES_PART_2 } from './blogArticlesPart2';
import { BlogArticle, BlogCategory } from './blogTypes';

export type { ArticleFaq, ArticleSection, ArticleTable, BlogArticle, BlogCategory, InteractiveToolId } from './blogTypes';

export const BLOG_CATEGORIES: ('All' | BlogCategory)[] = [
  'All',
  'Capture & Chrome',
  'Formats & Streaming',
  'Trim, Crop & Audio',
  'Workflow & Fixes',
];

export const BLOG_ARTICLES: BlogArticle[] = [
  ...BLOG_ARTICLES_PART_1,
  ...BLOG_ARTICLES_PART_2,
];

export function getArticleBySlug(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find((article) => article.slug === slug);
}

export function getRelatedArticles(article: BlogArticle): BlogArticle[] {
  const mapped = article.relatedSlugs
    .map((slug) => getArticleBySlug(slug))
    .filter((item): item is BlogArticle => Boolean(item));

  if (mapped.length >= 3) return mapped.slice(0, 3);

  const fallback = BLOG_ARTICLES.filter(
    (candidate) =>
      candidate.slug !== article.slug &&
      !mapped.some((m) => m.slug === candidate.slug)
  );
  return [...mapped, ...fallback].slice(0, 3);
}
