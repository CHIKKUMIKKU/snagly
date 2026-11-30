import { Check, Minus, ShieldCheck } from 'lucide-react';
import {
  AppRoute,
  FREE_LIMITS,
  PLAN_COMPARISON,
  PRICING_PLANS,
  PRO_INCLUDES,
  PlanId,
  SITE_CONFIG,
} from '../data/snaglyData';

interface PricingSectionProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

function buyHref(id: PlanId, name: string) {
  const link = SITE_CONFIG.checkout[id];
  if (link) return link;
  const subject = encodeURIComponent(`Snagly Pro — ${name} plan`);
  const body = encodeURIComponent(`Hi, I would like the Snagly Pro ${name} plan.\n\nMy email: `);
  return `mailto:${SITE_CONFIG.supportEmail}?subject=${subject}&body=${body}`;
}

function Cell({ value }: { value: string | boolean }) {
  if (value === true) return <Check className="mx-auto h-4 w-4 text-emerald-600" aria-label="Included" />;
  if (value === false) return <Minus className="mx-auto h-4 w-4 text-slate-300" aria-label="Not included" />;
  return <span>{value}</span>;
}

export function PricingSection({ onNavigate }: PricingSectionProps) {
  const freeList = [
    `${FREE_LIMITS.downloads} downloads ${FREE_LIMITS.period}`,
    `${FREE_LIMITS.bulk} bulk download ${FREE_LIMITS.period}, up to ${FREE_LIMITS.bulkSelection} videos`,
    'Full quality, up to 4K when the video has it',
    'Earn more credits when you run out',
    'Trim and crop included',
    'Send to phone after saving to Vault or PC',
  ];

  return (
    <section id="pricing" className="border-b border-slate-200 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-balance text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Start free. Earn more when you need it.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            Free gives you full quality and a daily allowance, including bulk download. Pro, with no daily
            limits and the phone QR in the detect window, is coming soon.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {/* Free */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <h3 className="font-display text-lg font-bold text-slate-950">Free</h3>
            <p className="mt-3 flex items-baseline gap-1">
              <span className="font-display text-4xl font-extrabold tracking-tight text-slate-950">$0</span>
              <span className="text-sm text-slate-500">forever</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">Try Snagly with daily credits. No account needed.</p>
            <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-700">
              {freeList.map((t) => (
                <li key={t} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <a
              href={SITE_CONFIG.chromeStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Add to Chrome
            </a>
          </div>

          {/* Paid plans */}
          {PRICING_PLANS.map((plan) => {
            const hot = plan.id === 'yearly';
            return (
              <div
                key={plan.id}
                className={`relative flex flex-col rounded-2xl p-6 ${
                  hot ? 'border-2 border-blue-600 bg-slate-950 text-white shadow-xl shadow-blue-600/10' : 'border border-slate-200 bg-white'
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 left-6 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">
                    {plan.badge}
                  </span>
                )}
                <h3 className={`font-display text-lg font-bold ${hot ? 'text-white' : 'text-slate-950'}`}>
                  Pro {plan.name}
                </h3>
                <p className="mt-3 flex items-baseline gap-1">
                  <span className={`font-display text-4xl font-extrabold tracking-tight ${hot ? 'text-white' : 'text-slate-950'}`}>
                    {plan.price}
                  </span>
                  <span className={`text-sm ${hot ? 'text-slate-300' : 'text-slate-500'}`}>{plan.cadence}</span>
                </p>
                <p className={`mt-2 text-sm leading-relaxed ${hot ? 'text-slate-300' : 'text-slate-600'}`}>{plan.note}</p>
                <ul className={`mt-5 flex-1 space-y-2.5 text-sm ${hot ? 'text-slate-100' : 'text-slate-700'}`}>
                  {PRO_INCLUDES.map((t) => (
                    <li key={t} className="flex gap-2">
                      <Check className={`mt-0.5 h-4 w-4 shrink-0 ${hot ? 'text-blue-400' : 'text-blue-600'}`} />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
                {SITE_CONFIG.proAvailable ? (
                  <a
                    href={buyHref(plan.id, plan.name)}
                    {...(SITE_CONFIG.checkout[plan.id] ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className={`mt-6 inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                      hot ? 'bg-blue-600 text-white hover:bg-blue-500' : 'bg-slate-950 text-white hover:bg-slate-800'
                    }`}
                  >
                    Get {plan.name} for {plan.price}
                  </a>
                ) : (
                  <span
                    className={`mt-6 inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold ${
                      hot ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    Coming soon
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Comparison */}
        <div className="mx-auto mt-16 max-w-4xl">
          <h3 className="font-display text-xl font-bold text-slate-950">Free and Pro, side by side</h3>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Feature</th>
                  <th scope="col" className="w-40 px-4 py-3 text-center font-semibold">Free</th>
                  <th scope="col" className="w-40 px-4 py-3 text-center font-semibold text-blue-700">Pro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PLAN_COMPARISON.map((row) => (
                  <tr key={row.feature}>
                    <th scope="row" className="px-4 py-3 font-medium text-slate-800">{row.feature}</th>
                    <td className="px-4 py-3 text-center text-slate-600"><Cell value={row.free} /></td>
                    <td className="px-4 py-3 text-center font-medium text-slate-900"><Cell value={row.pro} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Free downloads reset daily at 00:00 UTC. 1 earned credit = 1 video. Snagly never bypasses DRM and does
            not work on the sites excluded in its manifest, on any plan.
          </p>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4" />
          <span>Videos are processed on your device. Billing details are covered in the policies below.</span>
        </div>
        <div className="mt-4 flex justify-center gap-5 text-xs font-semibold text-slate-700">
          <button type="button" onClick={() => onNavigate('/terms')} className="underline underline-offset-2 hover:text-blue-700">Terms</button>
          <button type="button" onClick={() => onNavigate('/privacy')} className="underline underline-offset-2 hover:text-blue-700">Privacy</button>
          <button type="button" onClick={() => onNavigate('/refund-policy')} className="underline underline-offset-2 hover:text-blue-700">Refund policy</button>
        </div>
      </div>
    </section>
  );
}
