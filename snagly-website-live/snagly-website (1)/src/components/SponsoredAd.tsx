import { useEffect, useRef, useState } from 'react';

interface SponsoredAdProps {
  src: '/ads/native.html' | '/ads/banner.html';
  height: number;
  width?: number;
}

/**
 * A clearly labelled third-party ad on the main site. Never use it on /earn or tie it to credits.
 * The sandbox leaves out top navigation, so an ad cannot redirect the Snagly page by itself.
 */
export function SponsoredAd({ src, height, width }: SponsoredAdProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [fitted, setFitted] = useState(height);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frameRef.current?.contentWindow || e.origin !== window.location.origin) return;
      const h = Number(e.data?.snaglyAdHeight);
      if (h > 0) setFitted(Math.min(Math.ceil(h), 900));
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <aside aria-label="Advertisement" className="border-b border-slate-200 bg-white px-4 py-8">
      <p className="mb-2 text-center text-[11px] tracking-wide text-slate-400 uppercase">Advertisement</p>
      <iframe
        ref={frameRef}
        src={src}
        title="Advertisement"
        scrolling="no"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        className="mx-auto block max-w-full border-0"
        style={{ width: width ?? '100%', maxWidth: width ?? 1024, height: fitted }}
      />
    </aside>
  );
}
