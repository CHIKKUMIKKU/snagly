import { ArrowLeft, ArrowRight, Check, ChevronDown, Chrome, Share2, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BLOG_ARTICLES, BlogArticle, getRelatedArticles } from '../data/blogArticles';
import { AppRoute, SITE_CONFIG } from '../data/snaglyData';
import { BlogInteractiveTool } from './BlogInteractiveTools';

interface BlogArticlePageProps {
  article: BlogArticle;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function BlogArticlePage({ article, onNavigate }: BlogArticlePageProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState(article.sections[0]?.id ?? '');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedLink, setCopiedLink] = useState(false);

  const currentIdx = BLOG_ARTICLES.findIndex((item) => item.slug === article.slug);
  const prevArticle = currentIdx > 0 ? BLOG_ARTICLES[currentIdx - 1] : null;
  const nextArticle =
    currentIdx >= 0 && currentIdx < BLOG_ARTICLES.length - 1
      ? BLOG_ARTICLES[currentIdx + 1]
      : null;
  const related = getRelatedArticles(article);

  useEffect(() => {
    setActiveSectionId(article.sections[0]?.id ?? '');
    setOpenFaq(0);
    setScrollProgress(0);
  }, [article.slug, article.sections]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const height = doc.scrollHeight - doc.clientHeight;
      if (height <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, Math.round((scrollTop / height) * 100))));

      for (let i = article.sections.length - 1; i >= 0; i--) {
        const sec = document.getElementById(article.sections[i].id);
        if (sec && sec.getBoundingClientRect().top <= 160) {
          setActiveSectionId(article.sections[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [article.sections]);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, route: AppRoute) => {
    e.preventDefault();
    onNavigate(route);
  };

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSectionId(id);
    }
  };

  const handleShareCopy = () => {
    const url = `${SITE_CONFIG.websiteUrl}/blog/${article.slug}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <main className="flex-1 bg-[#FAFAFA]">
      {/* Thin Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-16 left-0 z-30 h-[2px] w-full bg-transparent"
      >
        <div
          className="h-full bg-blue-600 transition-[width] duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Article Hero Header */}
      <header className="border-b border-slate-200 bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Clean Unboxed Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="hover:text-slate-950"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <a
              href="/blog"
              onClick={(e) => handleLink(e, '/blog')}
              className="hover:text-slate-950"
            >
              Blog
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-slate-800">{article.category}</span>
          </nav>

          <div className="mt-6 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-blue-700 tabular-nums">
                Guide {String(article.index).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{article.category}</span>
              <span aria-hidden="true">·</span>
              <span>Updated {article.updatedAt}</span>
              <span aria-hidden="true">·</span>
              <span>{article.readingTimeMinutes} min read</span>
            </div>

            <h1
              className="font-display mt-3 font-extrabold tracking-tight text-slate-950 text-balance"
              style={{ fontSize: 'clamp(1.95rem, 3.6vw, 3rem)' }}
            >
              {article.title}
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {article.excerpt}
            </p>
          </div>
        </div>
      </header>

      {/* Two-Column Asymmetric Reading Canvas */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:px-8">
        {/* Main Reading Column (70% width -> 8 cols) */}
        <article className="lg:col-span-8">
          {/* Key Takeaways Summary Box */}
          <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
              Key Takeaways
            </p>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-700">
              {article.keyTakeaways.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Interactive Tool Embedded Early for Hands-On Reading */}
          <BlogInteractiveTool
            toolId={article.interactiveTool}
            title={article.interactiveToolTitle}
            caption={article.interactiveToolCaption}
          />

          {/* Article Sections */}
          <div className="max-w-[68ch] space-y-10">
            {article.sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-24 space-y-4">
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950">
                  {section.heading}
                </h2>

                {section.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-base leading-[1.75] text-slate-700"
                  >
                    {p}
                  </p>
                ))}

                {section.bullets && (
                  <ul className="space-y-2.5 pl-1 text-base leading-[1.7] text-slate-700">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-3">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.orderedSteps && (
                  <ol className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
                    {section.orderedSteps.map((step, idx) => (
                      <li key={step} className="flex items-start gap-3.5 text-sm leading-relaxed text-slate-700 sm:text-base">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 font-mono text-xs font-bold text-slate-900 tabular-nums">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                )}

                {section.table && (
                  <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    {section.table.caption && (
                      <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-600">
                        {section.table.caption}
                      </div>
                    )}
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/70">
                          {section.table.headers.map((header) => (
                            <th
                              key={header}
                              className="px-4 py-3 font-display text-xs font-bold text-slate-900"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {section.table.rows.map((row, rowIdx) => (
                          <tr key={rowIdx} className="hover:bg-slate-50/50">
                            {row.map((cell, cellIdx) => (
                              <td
                                key={cellIdx}
                                className={`px-4 py-3 align-top text-slate-700 ${
                                  cellIdx === 0 ? 'font-semibold text-slate-950' : ''
                                } tabular-nums`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.note && (
                  <div className="rounded-xl border border-amber-300/80 bg-amber-50/60 p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                      <div>
                        <p className="font-display text-sm font-bold text-slate-950">
                          {section.note.title}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-700">
                          {section.note.body}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            ))}

            {/* Article FAQ Section */}
            {article.faqs.length > 0 && (
              <section id="article-faq" className="scroll-mt-24 space-y-4 border-t border-slate-200 pt-8">
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950">
                  Frequently Asked Questions
                </h2>
                <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
                  {article.faqs.map((faq, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={faq.question} className="px-5 py-4">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
                        >
                          <span className="font-display text-sm font-bold text-slate-950 sm:text-base">
                            {faq.question}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                              isOpen ? 'rotate-180 text-slate-950' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                            {faq.answer}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Legal & Responsible Use Statement */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <p className="font-display text-sm font-bold text-slate-950">
                Responsible &amp; Authorized Media Use
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Snagly is designed strictly for videos you own, open-license resources, or media you
                have explicit permission to save offline. Snagly does not bypass DRM and does not
                support YouTube, Netflix, Prime Video, Disney+, Max, Hulu, Hotstar, X, or Reddit.
              </p>
            </section>

            {/* Previous / Next Article Bar */}
            <nav
              aria-label="Article sequence"
              className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-8 sm:grid-cols-2"
            >
              {prevArticle ? (
                <a
                  href={`/blog/${prevArticle.slug}`}
                  onClick={(e) => handleLink(e, `/blog/${prevArticle.slug}`)}
                  className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300"
                >
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Previous Guide
                  </span>
                  <span className="font-display mt-1.5 text-sm font-bold text-slate-950">
                    {prevArticle.title}
                  </span>
                </a>
              ) : (
                <div />
              )}

              {nextArticle && (
                <a
                  href={`/blog/${nextArticle.slug}`}
                  onClick={(e) => handleLink(e, `/blog/${nextArticle.slug}`)}
                  className="flex flex-col items-end rounded-xl border border-slate-200 bg-white p-4 text-right transition-colors hover:border-slate-300"
                >
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    Next Guide
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                  <span className="font-display mt-1.5 text-sm font-bold text-slate-950">
                    {nextArticle.title}
                  </span>
                </a>
              )}
            </nav>
          </div>
        </article>

        {/* Right Sticky Rail (30% width -> 4 cols) */}
        <aside className="lg:col-span-4">
          <div className="space-y-6 lg:sticky lg:top-24">
            {/* Table of Contents */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  On This Page
                </p>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {scrollProgress}%
                </span>
              </div>
              <ul className="mt-3 space-y-2">
                {article.sections.map((section) => (
                  <li key={section.id}>
                    <button
                      type="button"
                      onClick={() => scrollToHeading(section.id)}
                      className={`w-full cursor-pointer text-left text-xs leading-snug transition-colors ${
                        activeSectionId === section.id
                          ? 'font-semibold text-blue-700'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {section.heading}
                    </button>
                  </li>
                ))}
                {article.faqs.length > 0 && (
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToHeading('article-faq')}
                      className="w-full cursor-pointer text-left text-xs leading-snug text-slate-600 transition-colors hover:text-slate-950"
                    >
                      Frequently Asked Questions
                    </button>
                  </li>
                )}
              </ul>
            </div>

            {/* Quick Facts Definition List */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="border-b border-slate-100 pb-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Reference Summary
              </p>
              <dl className="mt-3 divide-y divide-slate-100 text-xs">
                {article.quickFacts.map((fact) => (
                  <div key={fact.label} className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-slate-500">{fact.label}</dt>
                    <dd className="text-right font-mono font-semibold text-slate-950 tabular-nums">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={handleShareCopy}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied article URL
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5" />
                      Copy canonical link
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Snagly Extension CTA */}
            <div className="rounded-2xl border border-slate-200 bg-slate-950 p-5 text-white">
              <p className="font-display text-base font-bold">
                Try Snagly Video Downloader
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Detect non-DRM MP4, WebM, HLS &amp; DASH streams, trim clips, extract audio, and lock
                media locally in Chrome.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <a
                  href={SITE_CONFIG.chromeStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  <Chrome className="h-4 w-4" />
                  Add Snagly to Chrome
                </a>
                <a
                  href="/blog"
                  onClick={(e) => handleLink(e, '/blog')}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-900"
                >
                  Browse all 20 guides
                </a>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Related Guides */}
      <section className="border-t border-slate-200 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-slate-950">Related Guides</h2>
            <a
              href="/blog"
              onClick={(e) => handleLink(e, '/blog')}
              className="text-xs font-semibold text-blue-700 hover:text-blue-900"
            >
              View all guides →
            </a>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {related.map((rel) => (
              <article
                key={rel.slug}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#FAFAFA] p-5 transition-colors hover:border-slate-300"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{rel.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{rel.readingTimeMinutes} min read</span>
                  </div>
                  <h3 className="font-display mt-2 text-base font-bold text-slate-950">
                    <a
                      href={`/blog/${rel.slug}`}
                      onClick={(e) => handleLink(e, `/blog/${rel.slug}`)}
                      className="hover:text-blue-700"
                    >
                      {rel.title}
                    </a>
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{rel.excerpt}</p>
                </div>
                <div className="mt-4 border-t border-slate-200/70 pt-3">
                  <a
                    href={`/blog/${rel.slug}`}
                    onClick={(e) => handleLink(e, `/blog/${rel.slug}`)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
                  >
                    Read guide
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
