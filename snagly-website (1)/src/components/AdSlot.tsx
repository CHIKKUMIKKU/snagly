import { useEffect, useRef } from 'react';

interface AdSlotProps {
  snippet: string;
  minHeight?: number;
}

/** Mounts an ad network snippet (script tags included) inside a labelled box. */
export function AdSlot({ snippet, minHeight = 250 }: AdSlotProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    host.innerHTML = '';
    if (!snippet) return;
    const tpl = document.createElement('template');
    tpl.innerHTML = snippet;
    Array.from(tpl.content.childNodes).forEach((node) => {
      if (node.nodeName === 'SCRIPT') {
        const old = node as HTMLScriptElement;
        const fresh = document.createElement('script');
        Array.from(old.attributes).forEach((a) => fresh.setAttribute(a.name, a.value));
        fresh.text = old.text;
        host.appendChild(fresh);
      } else {
        host.appendChild(node.cloneNode(true));
      }
    });
    return () => {
      host.innerHTML = '';
    };
  }, [snippet]);

  return (
    <div className="w-full">
      <p className="mb-1 text-center text-[11px] tracking-wide text-slate-400 uppercase">Advertisement</p>
      <div
        ref={hostRef}
        style={{ minHeight }}
        className="flex w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-400"
      >
        {!snippet && <span>Ad space (demo)</span>}
      </div>
    </div>
  );
}
