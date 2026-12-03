import { ArrowRight } from 'lucide-react';
import { BLOG_ARTICLES } from '../data/blogArticles';
import { AppRoute } from '../data/snaglyData';

interface BlogHomeSectionProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function BlogHomeSection({ onNavigate }: BlogHomeSectionProps) {
  const featuredSlugs = [
    'how-to-download-videos-using-google-chrome',
    'what-is-an-m3u8-file-hls-streaming',
    'video-quality-comparison-360p-480p-720p-1080p',
    'how-to-crop-a-video-landscape-vs-portrait',
    'why-does-my-downloaded-video-have-no-sound',
    'what-are-video-subtitles-srt-vs-vtt',
  ];

  const featured = BLOG_ARTICLES.filter((a) => featuredSlugs.includes(a.slug));

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, route: AppRoute) => {
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <section
      id="blog"
      className="border-b border-slate-200 bg-white py-16 sm:py-22"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
              Video Formats &amp; Guides
            </p>
            <h2
              className="font-display mt-2 font-extrabold tracking-tight text-slate-950 text-balance"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)' }}
            >
              Learn formats, streaming, and smart browser workflows.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Twenty interactive, step-by-step guides covering MP4, WebM, HLS, MPEG-DASH, trimming,
              cropping, audio extraction, subtitles, and responsible Chrome downloading.
            </p>
          </div>

          <a
            href="/blog"
            onClick={(e) => handleLink(e, '/blog')}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold whitespace-nowrap text-slate-900 transition-colors hover:bg-slate-50"
          >
            Browse all 20 guides
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((article) => (
            <article
              key={article.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#FAFAFA] p-6 transition-colors hover:border-slate-300"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>{article.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readingTimeMinutes} min read</span>
                </div>
                <h3 className="font-display mt-2.5 text-base font-bold leading-snug text-slate-950">
                  <a
                    href={`/blog/${article.slug}`}
                    onClick={(e) => handleLink(e, `/blog/${article.slug}`)}
                    className="hover:text-blue-700"
                  >
                    {article.title}
                  </a>
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {article.excerpt}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-200/70 pt-3.5 text-xs">
                <span className="font-mono text-slate-500">{article.primaryKeyword}</span>
                <a
                  href={`/blog/${article.slug}`}
                  onClick={(e) => handleLink(e, `/blog/${article.slug}`)}
                  className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-900"
                >
                  Read
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
