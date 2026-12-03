import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BLOG_ARTICLES, BLOG_CATEGORIES, BlogCategory } from '../data/blogArticles';
import { AppRoute } from '../data/snaglyData';

interface BlogIndexPageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function BlogIndexPage({ onNavigate }: BlogIndexPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const leadArticle = BLOG_ARTICLES[0];
  const spotlightSlugs = new Set([
    'what-is-an-mp4-video-file',
    'what-is-an-m3u8-file-hls-streaming',
    'video-quality-comparison-360p-480p-720p-1080p',
  ]);
  const spotlightArticles = BLOG_ARTICLES.filter((a) => spotlightSlugs.has(a.slug));

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BLOG_ARTICLES.filter((article) => {
      const matchesCat =
        selectedCategory === 'All' || article.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.primaryKeyword.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.secondaryKeywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleArticleClick = (e: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
    e.preventDefault();
    onNavigate(`/blog/${slug}`);
  };

  const showEditorialTiers = selectedCategory === 'All' && searchQuery.trim() === '';

  return (
    <main className="flex-1 bg-[#FAFAFA]">
      {/* Editorial Blog Header */}
      <section className="border-b border-slate-200 bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
              Snagly Media Guides
            </p>
            <h1
              className="font-display mt-2 font-extrabold tracking-tight text-slate-950 text-balance"
              style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.25rem)' }}
            >
              Practical guides to web video formats, streaming, and Chrome downloads.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Interactive tutorials, resolution calculators, and technical explainers for saving and
              organizing non-DRM media you own or have permission to download.
            </p>
          </div>

          {/* Search & Category Filter Bar */}
          <div className="mt-8 flex flex-col gap-4 border-t border-slate-100 pt-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {BLOG_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    selectedCategory === category
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search MP4, M3U8, crop, codecs..."
                aria-label="Search blog guides"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Tier 1 & Tier 2: Lead Story + Spotlight Row (shown when unfiltered) */}
      {showEditorialTiers && (
        <section className="border-b border-slate-200 bg-[#FAFAFA] py-12 sm:py-16">
          <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6 lg:px-8">
            {/* Lead Featured Guide */}
            <article className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-12 lg:items-stretch">
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-blue-700">Featured Guide</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadArticle.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadArticle.readingTimeMinutes} min read</span>
                  </div>
                  <h2 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-slate-950 text-balance sm:text-3xl">
                    <a
                      href={`/blog/${leadArticle.slug}`}
                      onClick={(e) => handleArticleClick(e, leadArticle.slug)}
                      className="hover:text-blue-700"
                    >
                      {leadArticle.title}
                    </a>
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {leadArticle.excerpt}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                  <span className="font-mono text-xs text-slate-500">
                    Topic: {leadArticle.primaryKeyword}
                  </span>
                  <a
                    href={`/blog/${leadArticle.slug}`}
                    onClick={(e) => handleArticleClick(e, leadArticle.slug)}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-blue-700"
                  >
                    Read complete guide
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5 lg:col-span-5">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Key Takeaways
                  </p>
                  <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-700">
                    {leadArticle.keyTakeaways.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="mt-4 border-t border-slate-200/80 pt-3 text-xs text-slate-500">
                  Includes interactive 5-step Chrome capture walkthrough
                </p>
              </div>
            </article>

            {/* Secondary Spotlight Row */}
            <div>
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-950">
                  Essential Technical References
                </h2>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  03 Guides
                </span>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {spotlightArticles.map((article) => (
                  <article
                    key={article.slug}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readingTimeMinutes} min read</span>
                      </div>
                      <h3 className="font-display mt-2.5 text-lg font-bold leading-snug text-slate-950">
                        <a
                          href={`/blog/${article.slug}`}
                          onClick={(e) => handleArticleClick(e, article.slug)}
                          className="hover:text-blue-700"
                        >
                          {article.title}
                        </a>
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                        {article.excerpt}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                      <span className="font-mono text-slate-500">{article.primaryKeyword}</span>
                      <a
                        href={`/blog/${article.slug}`}
                        onClick={(e) => handleArticleClick(e, article.slug)}
                        className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-900"
                      >
                        Open
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Tier 3: Complete Filterable Archive of All 20 Guides */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-950">
                {showEditorialTiers ? 'All 20 Interactive Guides' : 'Matching Guides'}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Every article includes legal best practices, format comparisons, and an interactive learning tool.
              </p>
            </div>
            <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
              Showing {filteredArticles.length} of {BLOG_ARTICLES.length}
            </span>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-slate-400" />
              <h3 className="font-display mt-3 text-base font-bold text-slate-950">
                No matching guides found
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Try clearing your search or switching back to All categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-4 cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredArticles.map((article) => (
                <article
                  key={article.slug}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-700 tabular-nums">
                        {String(article.index).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readingTimeMinutes} min read</span>
                    </div>

                    <h3 className="font-display mt-2 text-lg font-bold leading-snug text-slate-950">
                      <a
                        href={`/blog/${article.slug}`}
                        onClick={(e) => handleArticleClick(e, article.slug)}
                        className="hover:text-blue-700"
                      >
                        {article.title}
                      </a>
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-4 border-t border-slate-100 pt-4 text-xs">
                    <span className="truncate font-mono text-slate-500">
                      {article.interactiveToolTitle}
                    </span>
                    <a
                      href={`/blog/${article.slug}`}
                      onClick={(e) => handleArticleClick(e, article.slug)}
                      className="inline-flex shrink-0 items-center gap-1 font-semibold whitespace-nowrap text-blue-700 hover:text-blue-900"
                    >
                      Read guide
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
