import fs from 'node:fs';
import path from 'node:path';
import { BLOG_ARTICLES } from '../src/data/blogArticles.ts';
import { SITE_CONFIG } from '../src/data/snaglyData.ts';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  throw new Error('dist/index.html not found. Run vite build first.');
}

const baseHtml = fs.readFileSync(templatePath, 'utf8');

function escapeHtml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function replaceMetaAndTitle(
  html: string,
  opts: {
    title: string;
    description: string;
    canonicalUrl: string;
    ogType: 'website' | 'article';
    keywords?: string;
    jsonLd: Record<string, unknown>;
    rootFallbackHtml: string;
  }
): string {
  let out = html;

  out = out.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(opts.title)}</title>`);
  out = out.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(opts.description)}" />`
  );
  out = out.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/,
    `<link rel="canonical" href="${escapeHtml(opts.canonicalUrl)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:type"[\s\S]*?\/>/,
    `<meta property="og:type" content="${opts.ogType}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/,
    `<meta property="og:url" content="${escapeHtml(opts.canonicalUrl)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapeHtml(opts.title)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeHtml(opts.description)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${escapeHtml(opts.title)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${escapeHtml(opts.description)}" />`
  );

  const keywordsTag = opts.keywords
    ? `\n    <meta name="keywords" content="${escapeHtml(opts.keywords)}" />`
    : '';
  const ldScript = `\n    <script type="application/ld+json" id="snagly-dynamic-ld">${JSON.stringify(opts.jsonLd)}</script>`;

  out = out.replace('</head>', `${keywordsTag}${ldScript}\n  </head>`);
  out = out.replace('<div id="root"></div>', `<div id="root">${opts.rootFallbackHtml}</div>`);

  return out;
}

const blogIndexUrl = `${SITE_CONFIG.websiteUrl}/blog`;
const blogIndexHtml = replaceMetaAndTitle(baseHtml, {
  title: 'Snagly Blog — Video Formats, Streaming & Chrome Download Guides',
  description:
    'Browse 20 interactive, legal guides on Chrome video downloading, MP4 vs WebM, HLS M3U8, MPEG-DASH, trimming, cropping, subtitles, and codec comparisons.',
  canonicalUrl: blogIndexUrl,
  ogType: 'website',
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Snagly Media & Video Format Guides',
    url: blogIndexUrl,
    publisher: { '@type': 'Organization', name: 'Snagly', url: SITE_CONFIG.websiteUrl },
  },
  rootFallbackHtml: `
    <main style="max-width:960px;margin:40px auto;padding:0 16px;font-family:sans-serif;">
      <h1>Snagly Video Guides &amp; Format Reference</h1>
      <p>Practical, legal guides for working with non-DRM MP4, WebM, HLS, and MPEG-DASH media in Chrome.</p>
      <ul>
        ${BLOG_ARTICLES.map(
          (a) =>
            `<li><a href="/blog/${escapeHtml(a.slug)}">${escapeHtml(a.title)}</a> — ${escapeHtml(a.metaDescription)}</li>`
        ).join('\n        ')}
      </ul>
    </main>
  `,
});

const blogDir = path.join(distDir, 'blog');
fs.mkdirSync(blogDir, { recursive: true });
fs.writeFileSync(path.join(blogDir, 'index.html'), blogIndexHtml, 'utf8');

for (const article of BLOG_ARTICLES) {
  const canonicalUrl = `${SITE_CONFIG.websiteUrl}/blog/${article.slug}`;
  const articleDir = path.join(blogDir, article.slug);
  fs.mkdirSync(articleDir, { recursive: true });

  const articleBodyHtml = `
    <main style="max-width:760px;margin:40px auto;padding:0 16px;font-family:sans-serif;line-height:1.7;">
      <nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/blog">Blog</a> / <span>${escapeHtml(article.category)}</span></nav>
      <article>
        <h1>${escapeHtml(article.title)}</h1>
        <p>${escapeHtml(article.metaDescription)}</p>
        ${article.sections
          .map(
            (sec) => `
          <section>
            <h2>${escapeHtml(sec.heading)}</h2>
            ${sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
            ${sec.bullets ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
            ${sec.orderedSteps ? `<ol>${sec.orderedSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>` : ''}
            ${
              sec.table
                ? `<table><thead><tr>${sec.table.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${sec.table.rows.map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
                : ''
            }
          </section>`
          )
          .join('')}
        ${
          article.faqs.length
            ? `<section><h2>Frequently Asked Questions</h2>${article.faqs
                .map((f) => `<h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p>`)
                .join('')}</section>`
            : ''
        }
      </article>
    </main>
  `;

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_CONFIG.websiteUrl}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: blogIndexUrl },
        { '@type': 'ListItem', position: 3, name: article.title, item: canonicalUrl },
      ],
    },
    {
      '@type': 'BlogPosting',
      headline: article.title,
      description: article.metaDescription,
      keywords: [article.primaryKeyword, ...article.secondaryKeywords].join(', '),
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
      author: { '@type': 'Organization', name: 'Snagly Editorial', url: SITE_CONFIG.websiteUrl },
      publisher: {
        '@type': 'Organization',
        name: 'Snagly',
        url: SITE_CONFIG.websiteUrl,
        logo: { '@type': 'ImageObject', url: `${SITE_CONFIG.websiteUrl}/snagly-logo.png` },
      },
    },
  ];

  if (article.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: article.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }

  const pageHtml = replaceMetaAndTitle(baseHtml, {
    title: article.seoTitle,
    description: article.metaDescription,
    canonicalUrl,
    ogType: 'article',
    keywords: [article.primaryKeyword, ...article.secondaryKeywords].join(', '),
    jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    rootFallbackHtml: articleBodyHtml,
  });

  fs.writeFileSync(path.join(articleDir, 'index.html'), pageHtml, 'utf8');
}

const coreRoutes = [
  { path: '/', priority: '1.0', changefreq: 'weekly', lastmod: '2026-12-03' },
  { path: '/architecture', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-03' },
  { path: '/features', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-03' },
  { path: '/pricing', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-03' },
  { path: '/blog', priority: '0.9', changefreq: 'weekly', lastmod: '2026-12-03' },
  { path: '/terms', priority: '0.3', changefreq: 'yearly', lastmod: '2026-11-01' },
  { path: '/privacy', priority: '0.3', changefreq: 'yearly', lastmod: '2026-11-01' },
  { path: '/refund-policy', priority: '0.3', changefreq: 'yearly', lastmod: '2026-11-01' },
  { path: '/contact', priority: '0.4', changefreq: 'yearly', lastmod: '2026-11-01' },
];

const sitemapUrls = [
  ...coreRoutes.map(
    (r) => `  <url>
    <loc>${SITE_CONFIG.websiteUrl}${r.path}</loc>
    <lastmod>${r.lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  ),
  ...BLOG_ARTICLES.map(
    (a) => `  <url>
    <loc>${SITE_CONFIG.websiteUrl}/blog/${a.slug}</loc>
    <lastmod>${a.updatedAt}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`
  ),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.join('\n')}
</urlset>
`;

fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

console.log(`Pre-rendered /blog + ${BLOG_ARTICLES.length} static SEO article pages and sitemap.xml.`);
