import { AppRoute, SITE_CONFIG } from '../data/snaglyData';
import { SnaglyLogo } from './SnaglyLogo';

interface FooterProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const handleAnchor = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: AppRoute,
    sectionId?: string
  ) => {
    e.preventDefault();
    onNavigate(route, sectionId);
  };

  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand & Merchant Disclosure */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5 text-white">
              <SnaglyLogo className="h-8 w-8" />
              <span className="font-display text-xl font-bold tracking-tight">
                {SITE_CONFIG.brandName}
              </span>
            </div>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-400">
              {SITE_CONFIG.fullTitle}. Find, trim and save web videos, keep them private, and send them to your phone.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Free to start. Pro is $4.99 a month, $29.99 a year or $64.99 one time.
            </p>
          </div>

          {/* Product Navigation */}
          <div className="md:col-span-2">
            <h4 className="font-display text-xs font-bold tracking-wider text-white uppercase">
              Product
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <a
                  href="/architecture#architecture"
                  onClick={(e) => handleAnchor(e, '/architecture', 'architecture')}
                  className="hover:text-white"
                >
                  How it works
                </a>
              </li>
              <li>
                <a
                  href="/#workflow"
                  onClick={(e) => handleAnchor(e, '/', 'workflow')}
                  className="hover:text-white"
                >
                  Step by step
                </a>
              </li>
              <li>
                <a
                  href="/#compare"
                  onClick={(e) => handleAnchor(e, '/', 'compare')}
                  className="hover:text-white"
                >
                  Comparison
                </a>
              </li>
              <li>
                <a
                  href="/pricing#pricing"
                  onClick={(e) => handleAnchor(e, '/pricing', 'pricing')}
                  className="hover:text-white"
                >
                  Availability
                </a>
              </li>
              <li>
                <a
                  href="/blog"
                  onClick={(e) => handleAnchor(e, '/blog')}
                  className="hover:text-white"
                >
                  Blog &amp; Guides
                </a>
              </li>
              <li>
                <a
                  href="/#faq"
                  onClick={(e) => handleAnchor(e, '/', 'faq')}
                  className="hover:text-white"
                >
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Legal & Compliance Links */}
          <div className="md:col-span-2">
            <h4 className="font-display text-xs font-bold tracking-wider text-white uppercase">
              Legal
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <a
                  href="/terms"
                  onClick={(e) => handleAnchor(e, '/terms')}
                  className="hover:text-white"
                >
                  Terms of Service
                </a>
              </li>
              <li>
                <a
                  href="/refund-policy"
                  onClick={(e) => handleAnchor(e, '/refund-policy')}
                  className="hover:text-white"
                >
                  Refund Policy
                </a>
              </li>
              <li>
                <a
                  href="/privacy"
                  onClick={(e) => handleAnchor(e, '/privacy')}
                  className="hover:text-white"
                >
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>

          {/* Support & Contact */}
          <div className="md:col-span-3">
            <h4 className="font-display text-xs font-bold tracking-wider text-white uppercase">
              Support
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.supportEmail}`}
                  className="font-mono text-slate-200 underline decoration-slate-600 underline-offset-4 hover:text-white"
                >
                  {SITE_CONFIG.supportEmail}
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => handleAnchor(e, '/contact')}
                  className="hover:text-white"
                >
                  Contact &amp; Product Support
                </a>
              </li>
              <li className="text-slate-400">Website: {SITE_CONFIG.websiteUrl}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            &copy; 2026 {SITE_CONFIG.brandName} ({SITE_CONFIG.domain}). All rights reserved.
          </p>
          <p>Snagly does not bypass DRM and does not host video content.</p>
        </div>
      </div>
    </footer>
  );
}
