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
  title: 'Snagly Blog: Video Formats, Streaming & Chrome Download Guides',
  description:
    'Browse 20 interactive guides on Chrome video downloading, MP4 vs WebM, HLS M3U8, MPEG-DASH, trimming, cropping, subtitles, and codec comparisons.',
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
      <p>Practical guides for working with MP4, WebM, HLS, and MPEG-DASH media in Chrome.</p>
      <ul>
        ${BLOG_ARTICLES.map(
          (a) =>
            `<li><a href="/blog/${escapeHtml(a.slug)}">${escapeHtml(a.title)}</a>: ${escapeHtml(a.metaDescription)}</li>`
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

const staticPages: Array<{
  route: string;
  title: string;
  description: string;
  heading: string;
  bodyHtml: string;
}> = [
  {
    route: 'terms',
    title: 'Terms of Service | Snagly (snagly.video)',
    description: 'Review the Terms of Service for Snagly (snagly.video).',
    heading: 'Snagly Terms of Service',
    bodyHtml: `
      <p>Last updated: ${escapeHtml(SITE_CONFIG.lastUpdated)}. Applies to ${escapeHtml(SITE_CONFIG.fullTitle)} and ${escapeHtml(SITE_CONFIG.websiteUrl)}.</p>
      <h2>1. Current Availability</h2>
      <p>Snagly offers a Free plan (3 downloads and 2 bulk downloads per day up to 1080p) and a Pro plan: Monthly ($4.99/month), Yearly ($29.99/year), and Lifetime ($64.99 one time).</p>
      <h2>2. Compatibility</h2>
      <p>Snagly does not bypass DRM encryption and does not claim to work on every website. Use the Free plan to verify compatibility before purchasing Pro.</p>
      <h2>3. Refund Policy</h2>
      <p>Monthly and Yearly plans can be cancelled anytime. Orders are processed by Paddle.com as Merchant of Record. See our <a href="/refund-policy">Refund Policy</a> or contact <a href="mailto:${escapeHtml(SITE_CONFIG.supportEmail)}">${escapeHtml(SITE_CONFIG.supportEmail)}</a>.</p>
    `,
  },
  {
    route: 'refund-policy',
    title: 'Refund & Cancellation Policy | Snagly (snagly.video)',
    description: 'Read Snagly cancellation and refund policies for Pro plans.',
    heading: 'Snagly Refund & Cancellation Policy',
    bodyHtml: `
      <p>Last updated: ${escapeHtml(SITE_CONFIG.lastUpdated)}. Applies to ${escapeHtml(SITE_CONFIG.brandName)} (${escapeHtml(SITE_CONFIG.websiteUrl)}).</p>
      <h2>Subscription Cancellations</h2>
      <p>You can cancel a Monthly ($4.99) or Yearly ($29.99) plan at any time and keep Pro until the end of the paid period.</p>
      <h2>Refund Eligibility</h2>
      <p>Our order process is conducted by our online reseller Paddle.com as Merchant of Record. Refund requests may be submitted within 14 days of the transaction date and are reviewed in accordance with Paddle's Refund Policy and Buyer Terms. Contact <a href="mailto:${escapeHtml(SITE_CONFIG.supportEmail)}">${escapeHtml(SITE_CONFIG.supportEmail)}</a> for assistance.</p>
    `,
  },
  {
    route: 'privacy',
    title: 'Privacy Policy | Snagly (snagly.video)',
    description: 'Learn how Snagly keeps downloaded videos and Private Vault media strictly local on your device.',
    heading: 'Snagly Privacy Policy',
    bodyHtml: `
      <p>Last updated: ${escapeHtml(SITE_CONFIG.lastUpdated)}. Website: ${escapeHtml(SITE_CONFIG.websiteUrl)} · Contact: ${escapeHtml(SITE_CONFIG.supportEmail)}.</p>
      <h2>1. Local-First Browser Execution</h2>
      <p>Snagly executes locally in Chrome. Videos, folders, Private Vault, and PIN stay on your device. We do not collect, log, or sell your browsing history or downloaded files.</p>
      <h2>2. Send to Phone &amp; Payments</h2>
      <p>Send to Phone transfers files directly between your computer and phone without uploading videos to Snagly servers. Pro checkout is handled by our Merchant of Record.</p>
    `,
  },
  {
    route: 'contact',
    title: 'Support & Contact | Snagly (snagly.video)',
    description: 'Contact Snagly developer support for compatibility, installation, and technical help.',
    heading: 'Support & Contact',
    bodyHtml: `
      <p>Direct email support for Snagly (${escapeHtml(SITE_CONFIG.domain)}) installation, privacy, compatibility, and technical questions.</p>
      <p>Support Email: <a href="mailto:${escapeHtml(SITE_CONFIG.supportEmail)}">${escapeHtml(SITE_CONFIG.supportEmail)}</a></p>
      <p>Policy Links: <a href="/terms">Terms of Service</a> · <a href="/refund-policy">Refund Policy</a> · <a href="/privacy">Privacy Policy</a></p>
    `,
  },
  {
    route: 'pricing',
    title: 'Pricing: Free, Monthly, Yearly & Lifetime | Snagly Video Downloader',
    description:
      'Start free on Snagly with 3 single downloads and 2 bulk downloads per day up to 1080p, or upgrade to Monthly ($4.99), Yearly ($29.99), or Lifetime ($64.99).',
    heading: 'Snagly Pricing — Free, Monthly, Yearly & Lifetime',
    bodyHtml: `
      <p>Start free with 3 single downloads and 2 bulk downloads per day up to 1080p, or upgrade to Pro: Monthly ($4.99), Yearly ($29.99), or Lifetime ($64.99 one time).</p>
    `,
  },
  {
    route: 'features',
    title: 'Features | Snagly Video Downloader for Chrome',
    description:
      'Explore Snagly features: quality selection up to 4K, pre-download trimming, aspect cropping, subtitle translation, bulk queues, and QR phone transfer.',
    heading: 'Snagly Features',
    bodyHtml: `
      <p>Local-first Chrome video capture, clip trimming, 16:9 / 9:16 cropping, subtitle translation and burn-in, PIN-protected Private Vault, and QR Send to Phone.</p>
    `,
  },
  {
    route: 'architecture',
    title: 'How Snagly Works | Snagly Video Downloader',
    description:
      'See how Snagly captures HLS, MPEG-DASH, and MP4 streams locally, trims clips before downloading, locks videos in an OPFS PIN Vault, and sends files to your phone.',
    heading: 'How Snagly Works',
    bodyHtml: `
      <p>Play a video in Chrome, capture supported HLS/DASH/MP4 streams locally, trim or crop before downloading, and save to your folder, OPFS Private Vault, or phone via QR.</p>
    `,
  },
];

for (const page of staticPages) {
  const canonicalUrl = `${SITE_CONFIG.websiteUrl}/${page.route}`;
  const pageDir = path.join(distDir, page.route);
  fs.mkdirSync(pageDir, { recursive: true });
  const pageHtml = replaceMetaAndTitle(baseHtml, {
    title: page.title,
    description: page.description,
    canonicalUrl,
    ogType: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: page.title,
      description: page.description,
      url: canonicalUrl,
      publisher: { '@type': 'Organization', name: 'Snagly', url: SITE_CONFIG.websiteUrl },
    },
    rootFallbackHtml: `
      <main style="max-width:860px;margin:40px auto;padding:0 16px;font-family:sans-serif;line-height:1.7;">
        <nav aria-label="Breadcrumb"><a href="/">Back to ${escapeHtml(SITE_CONFIG.domain)}</a></nav>
        <h1>${escapeHtml(page.heading)}</h1>
        ${page.bodyHtml}
      </main>
    `,
  });
  fs.writeFileSync(path.join(pageDir, 'index.html'), pageHtml, 'utf8');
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

console.log(
  `Pre-rendered /blog, ${BLOG_ARTICLES.length} article pages, ${staticPages.length} core/legal pages, and sitemap.xml.`
);
