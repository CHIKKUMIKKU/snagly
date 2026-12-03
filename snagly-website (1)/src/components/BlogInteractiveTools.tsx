import { Check, Copy, Film, Folder, Lock, Play, QrCode, Scissors, Sliders, Volume2, Wifi } from 'lucide-react';
import { useState } from 'react';
import { InteractiveToolId } from '../data/blogTypes';

interface InteractiveToolProps {
  toolId: InteractiveToolId;
  title: string;
  caption: string;
}

export function BlogInteractiveTool({ toolId, title, caption }: InteractiveToolProps) {
  return (
    <section
      aria-label={title}
      className="my-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="mb-5 border-b border-slate-100 pb-4">
        <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
          Interactive Tool
        </p>
        <h3 className="font-display mt-1 text-lg font-bold text-slate-950">{title}</h3>
        <p className="mt-1 text-sm text-slate-600">{caption}</p>
      </div>

      {toolId === 'chrome-workflow' && <ChromeWorkflowTool />}
      {toolId === 'container-lab' && <ContainerLabTool />}
      {toolId === 'stream-pipeline' && <StreamPipelineTool />}
      {toolId === 'quality-calculator' && <QualityCalculatorTool />}
      {toolId === 'trim-crop-simulator' && <TrimCropSimulatorTool />}
      {toolId === 'subtitle-inspector' && <SubtitleInspectorTool />}
      {toolId === 'troubleshooter-lab' && <TroubleshooterLabTool />}
      {toolId === 'vault-organizer' && <VaultOrganizerTool />}
    </section>
  );
}

/* 1. Chrome Capture & QR Workflow Walkthrough */
function ChromeWorkflowTool() {
  const steps = [
    {
      num: '01',
      label: 'Play Video',
      title: 'Start playback in Chrome',
      detail:
        'HTML5 players often wait until you press Play before requesting the `.mp4`, `.m3u8`, or `.mpd` media resource. Playing for 2–3 seconds exposes the stream locally inside your active tab.',
      tip: 'Shortcut: Press Alt+Shift+D anytime to toggle the Snagly Side Panel.',
    },
    {
      num: '02',
      label: 'Detect Streams',
      title: 'Inspect local detected resources',
      detail:
        'Snagly lists direct MP4/WebM files, adaptive HLS/DASH qualities, audio tracks, and SRT/VTT subtitles detected on the page—without sending your browsing history to remote servers.',
      tip: 'DRM-protected sites (Netflix, Prime, YouTube, etc.) are intentionally excluded.',
    },
    {
      num: '03',
      label: 'Quality & Trim',
      title: 'Choose resolution, trim, or crop',
      detail:
        'Pick 720p, 1080p, 4K, or Audio Only. Optionally set start/end timestamps and switch between 16:9 landscape or 9:16 portrait crop before downloading.',
      tip: 'Trimming before saving avoids downloading gigabytes of unwanted intro footage.',
    },
    {
      num: '04',
      label: 'Queue & Mux',
      title: 'Parallel fetch + audio/video merge',
      detail:
        'Segmented streams fetch in parallel and mux audio + video locally into one playable MP4. Large files support pause, resume, and bulk queue management.',
      tip: 'Cancelled downloads before completion never count against Free daily limits.',
    },
    {
      num: '05',
      label: 'Vault or Phone',
      title: 'Save privately or scan QR to phone',
      detail:
        'Store in your Downloads folder, lock inside the PIN-protected OPFS Private Vault, or scan the QR code to send the saved video straight to your phone.',
      tip: 'No mobile app install needed—your phone camera opens the browser receiver.',
    },
  ];

  const [active, setActive] = useState(0);
  const current = steps[active];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1 sm:grid-cols-5">
        {steps.map((s, idx) => (
          <button
            key={s.num}
            type="button"
            onClick={() => setActive(idx)}
            className={`cursor-pointer rounded-md px-2.5 py-2 text-left text-xs font-medium whitespace-nowrap transition-colors ${
              active === idx
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <span className="font-mono text-blue-700 tabular-nums">{s.num}</span>{' '}
            <span className="truncate">{s.label}</span>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-4">
          <h4 className="font-display text-base font-bold text-slate-950">
            {current.num}. {current.title}
          </h4>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            Step {active + 1} / {steps.length}
          </span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">{current.detail}</p>
        <p className="mt-3 border-t border-slate-200/80 pt-3 font-mono text-xs text-slate-600">
          {current.tip}
        </p>
      </div>
    </div>
  );
}

/* 2. Container & Codec Inspector */
function ContainerLabTool() {
  const containers = [
    {
      id: 'mp4',
      name: 'MP4 (.mp4)',
      origin: 'MPEG-4 Part 14 (ISO standard)',
      videoCodecs: 'H.264 (AVC), H.265 (HEVC), AV1',
      audioCodecs: 'AAC, MP3, AC-3',
      browserPlay: 'Universal across Chrome, Safari, Edge, Firefox',
      mobilePlay: 'Native on iOS Photos, Android Gallery, Smart TVs',
      bestFor: 'Everyday offline archives, client handoffs, video editors, and Phone QR transfers.',
    },
    {
      id: 'webm',
      name: 'WebM (.webm)',
      origin: 'Matroska-derived Open Web Standard',
      videoCodecs: 'VP8, VP9, AV1',
      audioCodecs: 'Opus, Vorbis',
      browserPlay: 'Native in Chrome, Firefox, Edge, modern Safari',
      mobilePlay: 'Native on Android; browser playback on modern iOS',
      bestFor: 'Compact screen captures, documentation clips, and royalty-free web embeds.',
    },
    {
      id: 'm4a',
      name: 'M4A / AAC Audio (.m4a)',
      origin: 'Audio-only MPEG-4 Container',
      videoCodecs: 'None (audio stream only)',
      audioCodecs: 'AAC, ALAC',
      browserPlay: 'Supported across desktop browsers & OS media players',
      mobilePlay: 'Native on iOS Apple Music/Files and Android players',
      bestFor: 'Extracting spoken lectures, interviews, or presentations at ~90% smaller size.',
    },
    {
      id: 'mp3',
      name: 'MP3 / WAV Audio',
      origin: 'Legacy Universal / Uncompressed PCM',
      videoCodecs: 'None (audio stream only)',
      audioCodecs: 'MP3 (lossy) / PCM (lossless)',
      browserPlay: 'Supported everywhere',
      mobilePlay: 'Supported on every phone, car head unit, and audio editor',
      bestFor: 'MP3 for universal playback; WAV when editing audio stems in a DAW.',
    },
  ];

  const [selected, setSelected] = useState(containers[0].id);
  const active = containers.find((c) => c.id === selected) ?? containers[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
        {containers.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(item.id)}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              selected === item.id
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>

      <dl className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/60 text-sm">
        <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
          <dt className="font-medium text-slate-500">Specification</dt>
          <dd className="font-mono text-xs text-slate-900 sm:col-span-2">{active.origin}</dd>
        </div>
        <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
          <dt className="font-medium text-slate-500">Video Codecs</dt>
          <dd className="font-mono text-xs text-slate-900 sm:col-span-2">{active.videoCodecs}</dd>
        </div>
        <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
          <dt className="font-medium text-slate-500">Audio Codecs</dt>
          <dd className="font-mono text-xs text-slate-900 sm:col-span-2">{active.audioCodecs}</dd>
        </div>
        <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
          <dt className="font-medium text-slate-500">Browser Playback</dt>
          <dd className="text-slate-800 sm:col-span-2">{active.browserPlay}</dd>
        </div>
        <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
          <dt className="font-medium text-slate-500">Mobile &amp; TVs</dt>
          <dd className="text-slate-800 sm:col-span-2">{active.mobilePlay}</dd>
        </div>
        <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
          <dt className="font-medium text-slate-500">Recommended For</dt>
          <dd className="font-medium text-slate-950 sm:col-span-2">{active.bestFor}</dd>
        </div>
      </dl>
    </div>
  );
}

/* 3. HLS & MPEG-DASH Stream Pipeline Visualizer */
function StreamPipelineTool() {
  const protocols = {
    hls: {
      label: 'HLS On-Demand (.m3u8)',
      manifestName: 'master.m3u8',
      manifestSnippet: `#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=5200000,RESOLUTION=1920x1080\n1080p/index.m3u8\n#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="aac",NAME="English"\naudio/en.m3u8`,
      stages: [
        { name: 'Master Playlist', desc: 'Lists 360p, 720p, 1080p video playlists and optional audio/subtitle tracks.' },
        { name: 'Segment List', desc: 'Breaks the video into 2–6s `.ts` or `.m4s` chunks listed in sequence.' },
        { name: 'Parallel Fetch', desc: 'Snagly downloads compatible segments concurrently without waiting one-by-one.' },
        { name: 'Local MP4 Mux', desc: 'Video & audio segments are interleaved into one standalone `.mp4` on your PC.' },
      ],
    },
    dash: {
      label: 'MPEG-DASH (.mpd)',
      manifestName: 'manifest.mpd',
      manifestSnippet: `<MPD type="static">\n  <AdaptationSet mimeType="video/mp4">\n    <Representation bandwidth="4800000" width="1920" height="1080"/>\n  </AdaptationSet>\n  <AdaptationSet mimeType="audio/mp4" lang="en"/>\n</MPD>`,
      stages: [
        { name: 'XML Manifest', desc: 'The `.mpd` XML defines separate Video, Audio, and Subtitle AdaptationSets.' },
        { name: 'Track Pairing', desc: 'Player picks matching 1080p video + AAC audio representations.' },
        { name: 'Init + Chunks', desc: 'Fetches `init.mp4` header plus numbered `.m4s` media segments.' },
        { name: 'Audio+Video Merge', desc: 'Snagly muxes both tracks locally so your saved MP4 never lacks sound.' },
      ],
    },
    live: {
      label: 'Live Stream (Rolling)',
      manifestName: 'live_stream.m3u8',
      manifestSnippet: `#EXTM3U\n#EXT-X-TARGETDURATION:4\n#EXT-X-MEDIA-SEQUENCE:1042\n#EXTINF:4.0,\nseg_1042.ts\n#EXTINF:4.0,\nseg_1043.ts  <!-- updates live every 4s -->`,
      stages: [
        { name: 'Rolling Window', desc: 'Live manifests continuously drop old segments and append new 4s chunks.' },
        { name: 'Start Recording', desc: 'Snagly begins capturing incoming non-DRM chunks from the moment you click Record.' },
        { name: 'Stream Append', desc: 'Audio and video packets stream directly to local storage with zero screen capture.' },
        { name: 'Stop & Finalize', desc: 'Stopping closes the MP4 container cleanly so every recorded second plays back.' },
      ],
    },
  };

  const [mode, setMode] = useState<'hls' | 'dash' | 'live'>('hls');
  const [stageIdx, setStageIdx] = useState(0);
  const current = protocols[mode];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
        {(['hls', 'dash', 'live'] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setMode(key);
              setStageIdx(0);
            }}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              mode === key ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            {protocols[key].label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        {current.stages.map((st, idx) => (
          <button
            key={st.name}
            type="button"
            onClick={() => setStageIdx(idx)}
            className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
              stageIdx === idx
                ? 'border-blue-600 bg-blue-50/50'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
              0{idx + 1}
            </div>
            <div className="mt-1 text-xs font-bold text-slate-950">{st.name}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 lg:col-span-5">
          <p className="text-xs font-semibold text-slate-500">Selected Stage</p>
          <p className="font-display mt-1 text-sm font-bold text-slate-950">
            {current.stages[stageIdx].name}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
            {current.stages[stageIdx].desc}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-950 p-4 text-slate-100 lg:col-span-7">
          <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
            <span className="font-mono">{current.manifestName}</span>
            <span>Manifest sample</span>
          </div>
          <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-200">
            {current.manifestSnippet}
          </pre>
        </div>
      </div>
    </div>
  );
}

/* 4. Resolution, Codec & File Size Calculator */
function QualityCalculatorTool() {
  const presets = [
    { id: '360p', label: '360p', dims: '640 × 360', pixels: 230400, h264Mbps: 0.9 },
    { id: '480p', label: '480p', dims: '854 × 480', pixels: 409920, h264Mbps: 1.8 },
    { id: '720p', label: '720p HD', dims: '1280 × 720', pixels: 921600, h264Mbps: 3.8 },
    { id: '1080p', label: '1080p FHD', dims: '1920 × 1080', pixels: 2073600, h264Mbps: 6.5 },
    { id: '1440p', label: '1440p QHD', dims: '2560 × 1440', pixels: 3686400, h264Mbps: 13.0 },
    { id: '2160p', label: '2160p 4K', dims: '3840 × 2160', pixels: 8294400, h264Mbps: 28.0 },
  ];

  const [resId, setResId] = useState('1080p');
  const [codec, setCodec] = useState<'h264' | 'h265'>('h264');
  const [minutes, setMinutes] = useState(15);

  const preset = presets.find((p) => p.id === resId) ?? presets[3];
  const effectiveMbps = codec === 'h265' ? +(preset.h264Mbps * 0.62).toFixed(2) : preset.h264Mbps;
  const audioMbps = 0.16;
  const totalMbps = effectiveMbps + audioMbps;
  const totalMegabytes = (totalMbps * 60 * minutes) / 8;
  const formattedSize =
    totalMegabytes >= 1024
      ? `${(totalMegabytes / 1024).toFixed(2)} GB`
      : `${Math.round(totalMegabytes)} MB`;
  const estSecondsAt30Mbps = Math.max(1, Math.round((totalMegabytes * 8) / 30));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setResId(p.id)}
              className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                resId === p.id ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setCodec('h264')}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              codec === 'h264' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            H.264 (AVC)
          </button>
          <button
            key="h265"
            type="button"
            onClick={() => setCodec('h265')}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              codec === 'h265' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            H.265 (HEVC)
          </button>
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <label htmlFor="duration-slider" className="font-medium text-slate-700">
            Video duration
          </label>
          <span className="font-mono font-semibold text-slate-950 tabular-nums">
            {minutes} minutes
          </span>
        </div>
        <input
          id="duration-slider"
          type="range"
          min={1}
          max={120}
          value={minutes}
          onChange={(e) => setMinutes(Number(e.target.value))}
          className="w-full accent-blue-600"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <p className="text-xs text-slate-500">Frame Size</p>
          <p className="font-mono mt-1 text-sm font-bold text-slate-950 tabular-nums">
            {preset.dims}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <p className="text-xs text-slate-500">Typical Bitrate</p>
          <p className="font-mono mt-1 text-sm font-bold text-slate-950 tabular-nums">
            {totalMbps.toFixed(1)} Mbps
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <p className="text-xs text-slate-500">Est. File Size</p>
          <p className="font-mono mt-1 text-sm font-bold text-blue-700 tabular-nums">
            {formattedSize}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <p className="text-xs text-slate-500">At 30 Mbps Wi-Fi</p>
          <p className="font-mono mt-1 text-sm font-bold text-slate-950 tabular-nums">
            {estSecondsAt30Mbps < 60
              ? `~${estSecondsAt30Mbps}s`
              : `~${(estSecondsAt30Mbps / 60).toFixed(1)} min`}
          </p>
        </div>
      </div>
    </div>
  );
}

/* 5. Video Trim & Aspect-Ratio Crop Previewer */
function TrimCropSimulatorTool() {
  const ratios = [
    { id: '16:9', label: '16:9 Landscape', widthPct: 100, heightPct: 100, dims: '1920 × 1080' },
    { id: '9:16', label: '9:16 Portrait', widthPct: 31.6, heightPct: 100, dims: '607 × 1080' },
    { id: '1:1', label: '1:1 Square', widthPct: 56.25, heightPct: 100, dims: '1080 × 1080' },
    { id: '4:3', label: '4:3 Classic', widthPct: 75, heightPct: 100, dims: '1440 × 1080' },
  ];

  const [ratioId, setRatioId] = useState('9:16');
  const [panOffset, setPanOffset] = useState(50);
  const [startSec, setStartSec] = useState(45);
  const [endSec, setEndSec] = useState(165);

  const ratio = ratios.find((r) => r.id === ratioId) ?? ratios[1];
  const totalSec = 600;
  const keptSec = Math.max(5, endSec - startSec);
  const savedPct = Math.round(((totalSec - keptSec) / totalSec) * 100);

  const fmt = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const maxLeft = 100 - ratio.widthPct;
  const cropLeft = (panOffset / 100) * maxLeft;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
        {ratios.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setRatioId(r.id)}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              ratioId === r.id ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Visual Frame Simulation */}
      <div className="relative mx-auto aspect-video w-full max-w-xl overflow-hidden rounded-xl border border-slate-300 bg-slate-900">
        <div className="absolute inset-0 flex items-center justify-around opacity-40">
          <div className="h-24 w-24 rounded-full border border-slate-500/60" />
          <div className="h-28 w-44 rounded-lg border border-slate-500/60" />
        </div>

        {/* Highlighted Crop Box */}
        <div
          className="absolute top-0 bottom-0 border-2 border-blue-500 bg-blue-500/15 transition-all duration-150"
          style={{
            left: `${cropLeft}%`,
            width: `${ratio.widthPct}%`,
          }}
        >
          <div className="flex h-full flex-col items-center justify-between p-2 text-white">
            <span className="bg-slate-950/80 px-2 py-0.5 font-mono text-[11px] tabular-nums">
              {ratio.label} · {ratio.dims}
            </span>
            <span className="bg-blue-600 px-2 py-0.5 font-mono text-[11px] font-semibold">
              Active Crop Window
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-medium text-slate-700">Crop Pan</span>
            <span className="font-mono text-slate-900 tabular-nums">{panOffset}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={panOffset}
            disabled={ratio.widthPct >= 99}
            onChange={(e) => setPanOffset(Number(e.target.value))}
            className="w-full accent-blue-600 disabled:opacity-40"
          />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-medium text-slate-700">Trim Start</span>
            <span className="font-mono text-slate-900 tabular-nums">{fmt(startSec)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={endSec - 15}
            step={5}
            value={startSec}
            onChange={(e) => setStartSec(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-medium text-slate-700">Trim End</span>
            <span className="font-mono text-slate-900 tabular-nums">{fmt(endSec)}</span>
          </div>
          <input
            type="range"
            min={startSec + 15}
            max={totalSec}
            step={5}
            value={endSec}
            onChange={(e) => setEndSec(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs">
        <span className="text-slate-700">
          Kept clip: <strong className="font-mono text-slate-950 tabular-nums">{fmt(keptSec)}</strong> of{' '}
          <span className="font-mono tabular-nums">10:00</span>
        </span>
        <span className="font-mono font-semibold text-blue-700 tabular-nums">
          {savedPct}% less data to download
        </span>
      </div>
    </div>
  );
}

/* 6. SRT vs VTT Subtitle Syntax Inspector */
function SubtitleInspectorTool() {
  const [format, setFormat] = useState<'srt' | 'vtt'>('srt');
  const [embedMode, setEmbedMode] = useState<'soft' | 'burnin'>('soft');

  const sampleSrt = `1
00:00:02,150 --> 00:00:05,400
Welcome to today's walkthrough on local video workflows.

2
00:00:05,800 --> 00:00:09,250
Notice how SRT separates milliseconds with a comma.`;

  const sampleVtt = `WEBVTT

00:00:02.150 --> 00:00:05.400 align:middle position:50%
Welcome to today's walkthrough on local video workflows.

00:00:05.800 --> 00:00:09.250
Notice how WebVTT starts with WEBVTT and uses a period.`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setFormat('srt')}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              format === 'srt' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            SubRip (.srt)
          </button>
          <button
            type="button"
            onClick={() => setFormat('vtt')}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              format === 'vtt' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            WebVTT (.vtt)
          </button>
        </div>

        <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setEmbedMode('soft')}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              embedMode === 'soft' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Separate Caption File
          </button>
          <button
            type="button"
            onClick={() => setEmbedMode('burnin')}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              embedMode === 'burnin' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Burned into Video
          </button>
        </div>
      </div>

      <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200">
        {format === 'srt' ? sampleSrt : sampleVtt}
      </pre>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-700">
        {embedMode === 'soft' ? (
          <p>
            <strong className="text-slate-950">Separate Caption File:</strong> Keeps video pixels untouched and lets viewers toggle or edit subtitles in VLC, Chrome, or translation tools.
          </p>
        ) : (
          <p>
            <strong className="text-slate-950">Burned-In Subtitles:</strong> Renders captions permanently onto the video frames so translated text appears reliably on every phone or social player.
          </p>
        )}
      </div>
    </div>
  );
}

/* 7. Troubleshooter Lab */
function TroubleshooterLabTool() {
  const scenarios = [
    {
      id: 'no-sound',
      label: 'Video has no sound',
      cause:
        'Adaptive streams (DASH / modern HLS) frequently serve video and audio as two separate tracks, or the player lacks an Opus/AC-3 decoder.',
      steps: [
        'Confirm audio plays on the original webpage when unmuted.',
        'Test the file in Chrome or VLC to rule out an OS player codec gap.',
        'Use Snagly’s combined stream download so compatible audio and video mux together.',
      ],
    },
    {
      id: 'slow',
      label: 'Download is slow',
      cause:
        'The host server throttles single HTTP connections, you chose an oversized 4K master, or segments are downloading sequentially over high-latency Wi-Fi.',
      steps: [
        'Choose 720p or 1080p instead of 4K when mobile or laptop viewing is enough.',
        'Pause competing cloud syncs or bulk items in the queue.',
        'Rely on Snagly’s parallel HLS/DASH segment fetcher to reduce round-trip delays.',
      ],
    },
    {
      id: 'resume-fail',
      label: 'Resume fails after pause',
      cause:
        'Many media servers issue temporary signed tokens inside stream URLs that expire after 15–120 minutes.',
      steps: [
        'Reload the webpage holding the authorized video and press Play for 2 seconds.',
        'Re-open Snagly to capture the freshly signed URL.',
        'Cancelled incomplete tasks on Snagly Free do not consume your daily allowance.',
      ],
    },
    {
      id: 'not-detected',
      label: 'Video not detected',
      cause:
        'The player has not started buffering yet, or the site uses DRM copy protection or is on Snagly’s excluded platform list.',
      steps: [
        'Press Play on the video and wait 3 seconds while the stream initializes.',
        'Confirm the site is non-DRM and not an excluded platform (YouTube, Netflix, etc.).',
        'Refresh the tab once with Snagly open to capture initial manifest requests.',
      ],
    },
  ];

  const [selectedId, setSelectedId] = useState(scenarios[0].id);
  const current = scenarios.find((s) => s.id === selectedId) ?? scenarios[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
        {scenarios.map((sc) => (
          <button
            key={sc.id}
            type="button"
            onClick={() => setSelectedId(sc.id)}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              selectedId === sc.id ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            {sc.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <p className="text-xs font-semibold text-slate-500">Likely Root Cause</p>
        <p className="mt-1 text-sm leading-relaxed text-slate-800">{current.cause}</p>

        <p className="mt-4 text-xs font-semibold text-slate-500">Recommended Fix</p>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-slate-700">
          {current.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* 8. Clean Filename & Vault Folder Builder */
function VaultOrganizerTool() {
  const [folder, setFolder] = useState('Courses');
  const [topic, setTopic] = useState('Lecture 04 Adaptive Streaming');
  const [resolution, setResolution] = useState('1080p');
  const [trimmed, setTrimmed] = useState(true);
  const [copied, setCopied] = useState(false);

  const cleanSlug =
    topic
      .trim()
      .replace(/[^a-zA-Z0-9\s-]/g, '')
      .replace(/\s+/g, '-') || 'Saved-Video';
  const suffix = trimmed ? `${resolution}-Trimmed` : resolution;
  const fullPath = `${folder}/2026-12-${cleanSlug}-${suffix}.mp4`;

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(fullPath).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="vault-folder" className="block text-xs font-medium text-slate-700">
            Vault / Folder
          </label>
          <select
            id="vault-folder"
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            <option>Courses</option>
            <option>Client-Reviews</option>
            <option>Reference-Clips</option>
            <option>Private-Vault</option>
          </select>
        </div>
        <div>
          <label htmlFor="vault-topic" className="block text-xs font-medium text-slate-700">
            Descriptive Title
          </label>
          <input
            id="vault-topic"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="vault-res" className="block text-xs font-medium text-slate-700">
            Quality &amp; State
          </label>
          <div className="mt-1 flex items-center gap-2">
            <select
              id="vault-res"
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option>720p</option>
              <option>1080p</option>
              <option>2160p</option>
              <option>Audio-M4A</option>
            </select>
            <button
              type="button"
              onClick={() => setTrimmed((prev) => !prev)}
              className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                trimmed
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-300 bg-white text-slate-600'
              }`}
            >
              {trimmed ? 'Trimmed' : 'Full'}
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-950 px-4 py-3 text-slate-100">
        <div className="flex items-center gap-2.5 overflow-x-auto">
          <Folder className="h-4 w-4 shrink-0 text-blue-400" />
          <code className="font-mono text-xs sm:text-sm">{fullPath}</code>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-slate-800 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-white transition-colors hover:bg-slate-700"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy path'}
        </button>
      </div>
    </div>
  );
}

// Keep unused lucide imports clean or remove unused icons: let's export a tiny icon map for cards if needed
export const TOOL_ICONS = {
  Film,
  Lock,
  Play,
  QrCode,
  Scissors,
  Sliders,
  Volume2,
  Wifi,
};
