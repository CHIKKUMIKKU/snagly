import { BlogArticle } from '../data/blogTypes';
import { AppRoute, SITE_CONFIG } from '../data/snaglyData';

const STATIC_ROUTE_META: Record<
  Exclude<AppRoute, `/blog/${string}`>,
  { title: string; description: string; canonicalPath: string }
> = {
  '/': {
    title: 'Snagly Video Downloader — Local Chrome Video Tools',
    description:
      'Snagly (snagly.video) is a local-first Chrome extension for capturing non-DRM HLS, MPEG-DASH, live streams, and MP4 videos, trimming clips, and organizing media privately.',
    canonicalPath: '/',
  },
  '/architecture': {
    title: 'How Snagly Works — Snagly Video Downloader',
    description:
      'See how Snagly captures non-DRM web video locally, trims 16:9 and 9:16 clips, stores files in a PIN-protected Private Vault, and sends to your phone.',
    canonicalPath: '/architecture',
  },
  '/features': {
    title: 'Features — Snagly Video Downloader for Chrome',
    description:
      'Explore Snagly features: quality selection up to 4K, pre-download trimming, aspect cropping, subtitle translation, bulk queues, and QR phone transfer.',
    canonicalPath: '/features',
  },
  '/pricing': {
    title: 'Pricing — Free, Monthly, Yearly & Lifetime | Snagly Video Downloader',
    description:
      'Start free on Snagly with 3 daily downloads and 1 bulk queue run, or review upcoming Monthly, Yearly, and Lifetime Pro tiers.',
    canonicalPath: '/pricing',
  },
  '/blog': {
    title: 'Snagly Blog — Video Formats, Streaming & Chrome Download Guides',
    description:
      'Browse 20 interactive, legal guides on Chrome video downloading, MP4 vs WebM, HLS M3U8, MPEG-DASH, trimming, cropping, subtitles, and codec comparisons.',
    canonicalPath: '/blog',
  },
  '/terms': {
    title: 'Terms of Service — Snagly (snagly.video)',
    description: 'Review the Terms of Service and authorized media use guidelines for Snagly.',
    canonicalPath: '/terms',
  },
  '/refund-policy': {
    title: 'Refund & Cancellation Policy — Snagly (snagly.video)',
    description: 'Read Snagly cancellation and refund policies for upcoming Pro plans.',
    canonicalPath: '/refund-policy',
  },
  '/privacy': {
    title: 'Privacy Policy — Snagly (snagly.video)',
    description: 'Learn how Snagly keeps downloaded videos and Private Vault media strictly local on your device.',
    canonicalPath: '/privacy',
  },
  '/contact': {
    title: 'Support & Contact — Snagly (snagly.video)',
    description: 'Contact Snagly developer support for compatibility, installation, and technical help.',
    canonicalPath: '/contact',
  },
  '/earn': {
    title: 'Earn Credits — Snagly',
    description: 'Earn extra daily Snagly download credits without creating an account.',
    canonicalPath: '/earn',
  },
};

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string) {
  if (typeof document === 'undefined') return;
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function setDynamicJsonLd(payload: Record<string, unknown> | null) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('snagly-dynamic-ld');
  if (!payload) {
    existing?.remove();
    return;
  }
  let script = existing as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'snagly-dynamic-ld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}

export function applyRouteSeo(route: AppRoute, article?: BlogArticle) {
  if (typeof document === 'undefined') return;

  if (route.startsWith('/blog/') && article) {
    const canonicalUrl = `${SITE_CONFIG.websiteUrl}/blog/${article.slug}`;
    document.title = article.seoTitle;
    setCanonical(canonicalUrl);
    setMetaTag('name', 'description', article.metaDescription);
    setMetaTag('name', 'keywords', [article.primaryKeyword, ...article.secondaryKeywords].join(', '));
    setMetaTag('property', 'og:type', 'article');
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:title', article.seoTitle);
    setMetaTag('property', 'og:description', article.metaDescription);
    setMetaTag('name', 'twitter:title', article.seoTitle);
    setMetaTag('name', 'twitter:description', article.metaDescription);

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_CONFIG.websiteUrl}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_CONFIG.websiteUrl}/blog` },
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

    setDynamicJsonLd({ '@context': 'https://schema.org', '@graph': graph });
    return;
  }

  const meta =
    STATIC_ROUTE_META[route as Exclude<AppRoute, `/blog/${string}`>] ?? STATIC_ROUTE_META['/'];
  const canonicalUrl = `${SITE_CONFIG.websiteUrl}${meta.canonicalPath}`;

  document.title = meta.title;
  setCanonical(canonicalUrl);
  setMetaTag('name', 'description', meta.description);
  setMetaTag('property', 'og:type', 'website');
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('property', 'og:title', meta.title);
  setMetaTag('property', 'og:description', meta.description);
  setMetaTag('name', 'twitter:title', meta.title);
  setMetaTag('name', 'twitter:description', meta.description);

  if (route === '/blog') {
    setDynamicJsonLd({
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'Snagly Media & Video Format Guides',
      description: meta.description,
      url: canonicalUrl,
      publisher: { '@type': 'Organization', name: 'Snagly', url: SITE_CONFIG.websiteUrl },
    });
  } else {
    setDynamicJsonLd(null);
  }
}
