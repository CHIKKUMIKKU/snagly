import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, Lock } from 'lucide-react';
import { EARN_CONFIG } from '../data/snaglyData';
import { AdSlot } from './AdSlot';

type Stage = 'idle' | 'playing' | 'done';

export function EarnPage() {
  const [stage, setStage] = useState<Stage>('idle');
  const [left, setLeft] = useState<number>(EARN_CONFIG.testWatchSeconds);

  // Install ID sent by the extension (?iid=...). Only a safe-looking value is accepted.
  const iid = useMemo(() => {
    try {
      const v = new URLSearchParams(window.location.search).get('iid') || '';
      return /^[A-Za-z0-9-]{8,64}$/.test(v) ? v : '';
    } catch {
      return '';
    }
  }, []);

  // This page is only for the extension, keep it out of search results.
  useEffect(() => {
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex, nofollow';
    document.head.appendChild(m);
    return () => {
      document.head.removeChild(m);
    };
  }, []);

  // Demo countdown: pauses while the tab is hidden, so the visitor has to stay on the page.
  useEffect(() => {
    if (stage !== 'playing') return;
    const t = window.setInterval(() => {
      if (document.hidden) return;
      setLeft((n) => {
        if (n <= 1) {
          window.clearInterval(t);
          setStage('done');
          return 0;
        }
        return n - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [stage]);

  const start = () => {
    setLeft(EARN_CONFIG.testWatchSeconds);
    setStage('playing');
  };

  return (
    <main className="flex-1 bg-[#FAFAFA] px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-xl">
        {EARN_CONFIG.testMode && (
          <p className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-center text-xs font-medium text-amber-900">
            Test mode: this is a demo. No credits are added yet.
          </p>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Earn more credits
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Watch one short ad to get <strong>+{EARN_CONFIG.creditsPerAd} credits</strong> in Snagly. You can do
            this up to {EARN_CONFIG.dailyLimit} times a day.
          </p>

          <ol className="mt-5 space-y-2 text-sm text-slate-700">
            <li className="flex gap-2"><span className="font-bold text-blue-600">1.</span> Press the Watch ad button.</li>
            <li className="flex gap-2"><span className="font-bold text-blue-600">2.</span> Keep this tab open until the ad ends.</li>
            <li className="flex gap-2"><span className="font-bold text-blue-600">3.</span> Your credits are added. Go back to Snagly.</li>
          </ol>

          {!iid && (
            <p className="mt-5 flex items-start gap-2 rounded-xl bg-slate-100 px-4 py-3 text-xs text-slate-600">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" />
              Open this page from the Snagly extension (Earn more credits button) so we know where to add your credits.
            </p>
          )}
          {iid && (
            <p className="mt-5 text-xs text-slate-500">
              Linked to your Snagly install: <span className="font-mono">{iid.slice(0, 4)}…{iid.slice(-4)}</span>
            </p>
          )}

          <div className="mt-6">
            {stage === 'idle' && (
              <button
                type="button"
                onClick={start}
                disabled={!iid && !EARN_CONFIG.testMode}
                className="w-full rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                Watch ad (+{EARN_CONFIG.creditsPerAd} credits)
              </button>
            )}

            {stage === 'playing' && (
              <div className="space-y-4">
                <AdSlot snippet={EARN_CONFIG.adSnippet} />
                <p className="flex items-center justify-center gap-2 text-sm font-medium text-slate-700">
                  <Clock className="h-4 w-4" />
                  {left > 0 ? `Please wait ${left}s. Keep this tab open.` : 'Done'}
                </p>
              </div>
            )}

            {stage === 'done' && (
              <div className="space-y-4 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <p className="text-base font-bold text-slate-950">
                  {EARN_CONFIG.testMode ? 'Demo finished' : `+${EARN_CONFIG.creditsPerAd} credits added`}
                </p>
                <p className="text-sm text-slate-600">
                  {EARN_CONFIG.testMode
                    ? 'In the live version your credits are added automatically here.'
                    : 'You can close this tab and go back to Snagly.'}
                </p>
                <button
                  type="button"
                  onClick={() => window.close()}
                  className="w-full rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  Back to Snagly (close tab)
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">
          Ads are shown by a third-party partner. Credits are never given for clicking an ad.
        </p>
      </div>
    </main>
  );
}
