import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Clock, Lock } from 'lucide-react';

const APPLIXIR_SDK = 'https://cdn.applixir.com/applixir.app.v6.1.0.js';

type Stage = 'loading' | 'unlinked' | 'off' | 'limit' | 'idle' | 'playing' | 'saving' | 'done' | 'error';

interface Status {
  mode: 'off' | 'timer' | 'applixir';
  creditsPerAd: number;
  minSeconds: number;
  applixirKey: string;
  linked: boolean;
  credits?: { bonus: number; earnLeftToday: number | null; earnDailyLimit: number };
}

declare global {
  interface Window {
    initializeAndOpenPlayer?: (options: {
      apiKey: string;
      injectionElementId: string;
      adStatusCallbackFn: (status: { type: string }) => void;
      adErrorCallbackFn: (error: unknown) => void;
    }) => void;
  }
}

async function earnApi(body: Record<string, unknown>) {
  const r = await fetch('/api/earn', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!data.ok) throw Object.assign(new Error(data.error), data);
  return data;
}

const plural = (n: number) => `${n} credit${n === 1 ? '' : 's'}`;

export function EarnPage() {
  const [stage, setStage] = useState<Stage>('loading');
  const [status, setStatus] = useState<Status | null>(null);
  const [left, setLeft] = useState(0);
  const [message, setMessage] = useState('');
  const [sdkReady, setSdkReady] = useState(false);
  const session = useRef<Promise<string> | null>(null);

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

  const load = useCallback(async () => {
    setStage('loading');
    setMessage('');
    try {
      const s: Status = await earnApi({ action: 'status' });
      setStatus(s);
      setStage(
        !s.linked ? 'unlinked' : s.mode === 'off' ? 'off' : s.credits?.earnLeftToday === 0 ? 'limit' : 'idle',
      );
    } catch {
      setMessage('Could not reach Snagly. Check your internet and try again.');
      setStage('error');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Load the rewarded-ad SDK only when that mode is switched on.
  useEffect(() => {
    if (status?.mode !== 'applixir') return;
    const script = document.createElement('script');
    script.src = APPLIXIR_SDK;
    script.onload = () => setSdkReady(true);
    script.onerror = () => {
      setMessage('The ad could not load. Turn off your ad blocker for this page and try again.');
      setStage('error');
    };
    document.body.appendChild(script);
    return () => script.remove();
  }, [status?.mode]);

  const finish = useCallback(async () => {
    setStage('saving');
    try {
      const sessionId = await session.current;
      let data;
      try {
        data = await earnApi({ action: 'complete', sessionId });
      } catch (e) {
        const err = e as Error & { retryAfterMs?: number };
        if (err.message !== 'too_early') throw e;
        await new Promise((r) => window.setTimeout(r, (err.retryAfterMs ?? 1000) + 250));
        data = await earnApi({ action: 'complete', sessionId });
      }
      setStatus(data);
      setStage('done');
    } catch (e) {
      if ((e as Error).message === 'earn_limit') {
        setStage('limit');
        return;
      }
      setMessage('Your credit could not be added. Please try again, and keep only one Earn tab open.');
      setStage('error');
    }
  }, []);

  // Wait mode: the countdown pauses while the tab is hidden.
  useEffect(() => {
    if (stage !== 'playing' || status?.mode !== 'timer') return;
    const t = window.setInterval(() => {
      if (!document.hidden) setLeft((n) => Math.max(0, n - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [stage, status?.mode]);

  useEffect(() => {
    if (stage === 'playing' && status?.mode === 'timer' && left === 0) void finish();
  }, [stage, left, status?.mode, finish]);

  const start = () => {
    if (!status) return;
    session.current = earnApi({ action: 'start' }).then((d) => d.sessionId as string);
    session.current.catch((e: Error) => {
      if (e.message === 'earn_limit') {
        setStage('limit');
        return;
      }
      setMessage('Could not start. Please try again.');
      setStage('error');
    });

    if (status.mode === 'timer') {
      session.current.then(
        () => {
          setLeft(status.minSeconds);
          setStage('playing');
        },
        () => {},
      );
      return;
    }

    // Rewarded video. The player is opened straight from the click so the browser allows sound.
    let rewarded = false;
    setStage('playing');
    const noReward = () => {
      if (rewarded) return;
      setMessage('The ad did not finish, or none is available right now. No credit was added.');
      setStage('error');
    };
    try {
      window.initializeAndOpenPlayer!({
        apiKey: status.applixirKey,
        injectionElementId: 'applixir-ad-container',
        adStatusCallbackFn: ({ type }) => {
          if (type === 'complete' && !rewarded) {
            rewarded = true;
            void finish();
          } else if (['allAdsCompleted', 'skipped', 'manuallyEnded', 'consentDeclined'].includes(type)) {
            noReward();
          }
        },
        adErrorCallbackFn: noReward,
      });
    } catch {
      noReward();
    }
  };

  const credits = status?.creditsPerAd ?? 1;
  const isAd = status?.mode === 'applixir';
  const button =
    'w-full rounded-xl px-5 py-3.5 text-sm font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:bg-slate-300';

  return (
    <main className="flex-1 bg-[#FAFAFA] px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Earn more credits
          </h1>
          {status && status.mode !== 'off' && (
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {isAd ? 'Watch one short ad' : `Wait ${status.minSeconds} seconds on this page`} to get{' '}
              <strong>+{plural(credits)}</strong> in Snagly. 1 credit = 1 video download.
              {status.credits && status.credits.earnLeftToday !== null && (
                <>
                  {' '}
                  Left today: <strong>{status.credits.earnLeftToday}</strong> of {status.credits.earnDailyLimit}.
                </>
              )}
            </p>
          )}
          {status?.mode === 'timer' && (
            <p className="mt-3 rounded-xl bg-blue-50 px-4 py-2.5 text-xs text-blue-900">
              No ad is needed right now. Later, a short ad may be shown before a credit is added.
            </p>
          )}

          <div id="applixir-ad-container" />

          <div className="mt-6" aria-live="polite">
            {stage === 'loading' && <p className="text-center text-sm text-slate-500">Loading…</p>}

            {stage === 'unlinked' && (
              <p className="flex items-start gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
                <Lock className="mt-0.5 h-4 w-4 shrink-0" />
                Open this page with the “Earn more credits” button inside the Snagly extension, so we know where
                to add your credits.
              </p>
            )}

            {stage === 'off' && (
              <p className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
                Earning credits is not available yet. Your free downloads reset every day.
              </p>
            )}

            {stage === 'limit' && (
              <div className="space-y-4">
                <p className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
                  You have reached today's limit for earning credits. It resets at 00:00 UTC.
                </p>
                <button type="button" onClick={() => window.close()} className={`${button} bg-slate-950 hover:bg-slate-800`}>
                  Back to Snagly
                </button>
              </div>
            )}

            {stage === 'idle' && (
              <button
                type="button"
                onClick={start}
                disabled={isAd && !sdkReady}
                className={`${button} bg-blue-600 hover:bg-blue-500`}
              >
                {isAd ? 'Watch ad' : 'Start'} (+{plural(credits)})
              </button>
            )}

            {(stage === 'playing' || stage === 'saving') && (
              <p className="flex items-center justify-center gap-2 text-sm font-medium text-slate-700">
                <Clock className="h-4 w-4" />
                {stage === 'saving'
                  ? 'Adding your credit…'
                  : isAd
                    ? 'Keep this tab open until the ad ends.'
                    : `Please wait ${left}s. Keep this tab open.`}
              </p>
            )}

            {stage === 'done' && (
              <div className="space-y-4 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <p className="text-base font-bold text-slate-950">+{plural(credits)} added</p>
                <p className="text-sm text-slate-600">
                  Earned credits now: <strong>{status?.credits?.bonus}</strong>
                </p>
                <button type="button" onClick={() => window.close()} className={`${button} bg-slate-950 hover:bg-slate-800`}>
                  Back to Snagly
                </button>
                {status?.credits?.earnLeftToday !== 0 && (
                  <button
                    type="button"
                    onClick={() => void load()}
                    className="text-sm font-semibold text-blue-700 underline underline-offset-2"
                  >
                    Earn another credit
                  </button>
                )}
                <p className="text-xs text-slate-500">If this tab does not close, close it yourself.</p>
              </div>
            )}

            {stage === 'error' && (
              <div className="space-y-4">
                <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{message}</p>
                <button type="button" onClick={() => void load()} className={`${button} bg-slate-950 hover:bg-slate-800`}>
                  Try again
                </button>
              </div>
            )}
          </div>
        </div>

        {isAd && (
          <p className="mt-4 text-center text-xs text-slate-500">
            Ads are shown by a third-party partner. You never need to click an ad to get a credit.
          </p>
        )}
      </div>
    </main>
  );
}
