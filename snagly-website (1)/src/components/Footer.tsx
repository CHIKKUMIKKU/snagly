import { AppRoute, SITE_CONFIG } from '../data/snaglyData';
import { SnaglyLogo } from './SnaglyLogo';

interface FooterProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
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
                <button
                  type="button"
                  onClick={() => onNavigate('/architecture', 'architecture')}
                  className="cursor-pointer hover:text-white"
                >
                  How it works
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/', 'workflow')}
                  className="cursor-pointer hover:text-white"
                >
                  Step by step
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/', 'compare')}
                  className="cursor-pointer hover:text-white"
                >
                  Comparison
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/pricing', 'pricing')}
                  className="cursor-pointer hover:text-white"
                >
                  Pricing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/', 'faq')}
                  className="cursor-pointer hover:text-white"
                >
                  FAQ
                </button>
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
                <button
                  type="button"
                  onClick={() => onNavigate('/terms')}
                  className="cursor-pointer hover:text-white"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/refund-policy')}
                  className="cursor-pointer hover:text-white"
                >
                  Refund Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/privacy')}
                  className="cursor-pointer hover:text-white"
                >
                  Privacy Policy
                </button>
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
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="cursor-pointer hover:text-white"
                >
                  Contact &amp; Product Support
                </button>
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

        {SITE_CONFIG.ads.smartlink && (
          <p className="mt-4 text-[11px] text-slate-500">
            Sponsored:{' '}
            <a
              href={SITE_CONFIG.ads.smartlink}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              className="underline decoration-slate-700 underline-offset-2 hover:text-slate-300"
            >
              See a partner offer
            </a>{' '}
            (advertisement, opens in a new tab)
          </p>
        )}
      </div>
    </footer>
  );
}
