export type AppRoute =
  | '/'
  | '/architecture'
  | '/features'
  | '/pricing'
  | '/terms'
  | '/refund-policy'
  | '/privacy'
  | '/contact'
  | '/earn';

export const SITE_CONFIG = {
  brandName: 'Snagly',
  fullTitle: 'Snagly Video Downloader: Trim, Bulk & Private Vault',
  version: '2.1',
  domain: 'snagly.video',
  websiteUrl: 'https://snagly.video',
  supportEmail: 'ramakantandon@gmail.com',
  chromeStoreUrl: 'https://chromewebstore.google.com/detail/eabjfnlogjgafmbnjiohbodeknohpccj',
  lastUpdated: 'November 2026',
  // Paste your hosted checkout links here (Razorpay / Stripe / Lemon Squeezy / Gumroad payment links).
  // While a link is empty, the buy button opens a pre-filled email to support instead.
  // Ad network Smartlink. Shown only as a clearly labelled "Sponsored" link that opens when the visitor clicks it.
  ads: {
    smartlink: '', // removed: smartlinks can open unrelated installer/offer pages
  },
  checkout: {
    monthly: '',
    yearly: '',
    lifetime: '',
  },
} as const;

export const EARN_CONFIG = {
  // While true, the /earn page runs a harmless demo: NO credits are added anywhere.
  testMode: true,
  creditsPerAd: 2,
  dailyLimit: 3,
  testWatchSeconds: 15,
  // Paste the snippet from a REWARDED-ad network here (for example AppLixir).
  // Do NOT paste Adsterra banners, native ads, popunders or smartlinks here: Adsterra forbids
  // rewarding users for ad views or clicks (incentivized traffic) and can close the account.
  adSnippet: '',
} as const;

export type PlanId = 'monthly' | 'yearly' | 'lifetime';

export const FREE_LIMITS = {
  downloads: 3,
  bulk: 2,
  bulkSelection: 2,
  maxQuality: '1080p',
  period: 'per day',
} as const;

export interface PricingPlan {
  id: PlanId;
  name: string;
  price: string;
  cadence: string;
  note: string;
  badge?: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  { id: 'monthly', name: 'Monthly', price: '$4.99', cadence: '/ month', note: 'Cancel anytime. Best for a single project.' },
  { id: 'yearly', name: 'Yearly', price: '$29.99', cadence: '/ year', note: 'About $2.50 a month. Saves 50% over monthly.', badge: 'Best value' },
  { id: 'lifetime', name: 'Lifetime', price: '$64.99', cadence: 'one time', note: 'Pay once. Pro stays unlocked, no renewals.' },
];

export const PRO_INCLUDES = [
  'Unlimited downloads, bulk queues and trims',
  'Quality up to 4K, or Best available',
  'Bulk selection with no cap (1–5 at a time)',
  'Phone QR straight from the detect window',
  'Every other Snagly feature, same as Free',
];

export interface FeatureRow { feature: string; free: string | boolean; pro: string | boolean }
export const PLAN_COMPARISON: FeatureRow[] = [
  { feature: 'Single downloads', free: '3 per day', pro: 'Unlimited' },
  { feature: 'Bulk downloads', free: '2 per day', pro: 'Unlimited' },
  { feature: 'Videos selected in one bulk run', free: 'Up to 2', pro: 'No cap' },
  { feature: 'Maximum quality', free: '1080p', pro: '4K / Best available' },
  { feature: 'Clip trim and 9:16 / 16:9 crop', free: 'Free while credits last', pro: 'Unlimited' },
  { feature: 'Send to phone after saving (Vault or PC)', free: true, pro: true },
  { feature: 'Phone QR from the detect window', free: false, pro: true },
  { feature: 'Live video, subtitles and MP4 downloads', free: true, pro: true },
  { feature: 'Subtitles and translation', free: true, pro: true },
  { feature: 'PIN Vault, Decoy PIN, Panic Hide, Auto-delete', free: true, pro: true },
  { feature: 'Remove file details before saving', free: true, pro: true },
];

export interface ToolbarStateItem {
  id: 'idle' | 'detected' | 'live' | 'panic';
  label: string;
  badgeText: string;
  summary: string;
  detail: string;
}

export const TOOLBAR_STATES: ToolbarStateItem[] = [
  { id: 'idle', label: 'Nothing found', badgeText: '—', summary: 'The icon stays grey on pages with no video.', detail: 'Snagly stays quiet until a video starts playing.' },
  { id: 'detected', label: 'Video found', badgeText: '3', summary: 'The icon turns blue and shows how many videos it found.', detail: 'Click it to see every video on the page and pick a quality.' },
  { id: 'live', label: 'Saving', badgeText: 'REC', summary: 'Shows when a video is being saved in the background.', detail: 'Close the window or switch tabs. Your video keeps saving.' },
  { id: 'panic', label: 'Panic Hide (Alt+Shift+H)', badgeText: 'Hidden', summary: 'One key press hides Snagly and locks your Vault.', detail: 'Use Alt+Shift+H on any page to hide everything instantly.' },
];

export interface WorkflowStage {
  step: string;
  id: string;
  shortTitle: string;
  title: string;
  lead: string;
  userAction: string;
  outcome: string;
  specs: string[];
}

export const WORKFLOW_STAGES: WorkflowStage[] = [
  { step: '01', id: 'detect', shortTitle: 'Find', title: 'Find the video', lead: 'Open a page and play the video. Snagly finds it for you.', userAction: 'Play a video, then click the Snagly icon. You can also paste a video link.', outcome: 'You see every video on the page with its quality and size.', specs: ['Auto detect', 'Paste a link'] },
  { step: '02', id: 'trim', shortTitle: 'Trim & Crop', title: 'Trim and crop first', lead: 'Keep just the part you want instead of the whole video.', userAction: 'Pick a start and end time. Choose landscape or vertical, or save audio only.', outcome: 'A smaller, ready-to-share clip.', specs: ['Start and end', 'Vertical crop', 'Audio only'] },
  { step: '03', id: 'process', shortTitle: 'Download', title: 'Download in one tap', lead: 'Choose your quality and download. You get one file that plays anywhere.', userAction: 'Pick a quality, add subtitles if you like, and press Download.', outcome: 'A normal MP4 that works on every device.', specs: ['MP4', 'Subtitles', 'Up to 4K on Pro'] },
  { step: '04', id: 'queue', shortTitle: 'Bulk', title: 'Download many at once', lead: 'Pick several videos from a page and let Snagly do them one after another.', userAction: 'Press Alt+Shift+B, tick the videos you want, and start.', outcome: 'Keep browsing while your videos download.', specs: ['Alt+Shift+B', 'Pause and resume', 'Schedule'] },
  { step: '05', id: 'vault', shortTitle: 'Save or Vault', title: 'Keep it private', lead: 'Save to a folder you choose, or lock videos in a private Vault.', userAction: 'Choose a folder once. Or turn on the Vault and set a PIN.', outcome: 'Your videos stay organised and private.', specs: ['PIN lock', 'Decoy PIN', 'Auto-delete'] },
  { step: '06', id: 'phone', shortTitle: 'Send to Phone', title: 'Send it to your phone', lead: 'Scan a QR code and the video lands on your phone. No cables, no apps.', userAction: 'Click Send to Phone and scan the code with your phone camera.', outcome: 'The video is on your phone in seconds.', specs: ['QR code', 'No cables', 'No app needed'] },
];

export const DATA_FLOW_NODES = [
  { num: '01', title: 'Open a video', caption: 'Play any video in Chrome.' },
  { num: '02', title: 'Snagly finds it', caption: 'It shows up in the Snagly window.' },
  { num: '03', title: 'Trim and choose', caption: 'Pick your clip, crop and quality.' },
  { num: '04', title: 'Save or send', caption: 'Save to your PC, your Vault or your phone.' },
];

export const CORE_CAPABILITIES = [
  { num: '01', title: 'Download videos in the quality you want', summary: 'Snagly finds videos on the page and lets you pick the quality. Free goes up to 1080p. Pro goes up to 4K.', specs: ['Up to 4K on Pro', 'Audio only', 'Many languages'], span: 'lg:col-span-2' },
  { num: '02', title: 'Trim and crop', summary: 'Keep only the part you want. Switch between landscape and vertical for Reels and Shorts.', specs: ['Trim', 'Vertical crop'], span: 'lg:col-span-1' },
  { num: '03', title: 'Private Vault', summary: 'Lock your videos with a PIN. A decoy PIN shows an empty Vault. Set videos to delete themselves, or hide Snagly with one key.', specs: ['PIN', 'Decoy PIN', 'Panic Hide'], span: 'lg:col-span-1' },
  { num: '04', title: 'Subtitles', summary: 'Find subtitles on the page, translate them, and keep them separate or add them into the video.', specs: ['Translate', 'Add to video'], span: 'lg:col-span-1' },
  { num: '05', title: 'Bulk and Send to Phone', summary: 'Download many videos in one go, then send any saved video to your phone with a QR code.', specs: ['Bulk download', 'QR to phone'], span: 'lg:col-span-1' },
];

export interface UseCasePersona {
  num: string;
  role: string;
  headline: string;
  painPoint: string;
  howSnaglyHelps: string;
  keyTools: string[];
}

export const USE_CASE_PERSONAS: UseCasePersona[] = [
  { num: '01', role: 'Creators', headline: 'Clip the best part and make it vertical.', painPoint: 'Downloading a whole long video just to use a few seconds wastes time.', howSnaglyHelps: 'Pick the start and end, choose vertical or landscape, and download only the clip.', keyTools: ['Trim', 'Vertical crop', 'MP4', 'Audio only'] },
  { num: '02', role: 'Students and Researchers', headline: 'Save lessons and translate the subtitles.', painPoint: 'Videos disappear and subtitles are not always in your language.', howSnaglyHelps: 'Save the video, translate the subtitles, and keep everything in one folder.', keyTools: ['Subtitles', 'Translate', 'Folders'] },
  { num: '03', role: 'Privacy-minded users', headline: 'Keep your videos to yourself.', painPoint: 'Normal downloads show up in your browser history and shared folders.', howSnaglyHelps: 'Lock videos in a PIN-protected Vault, use a decoy PIN, and hide Snagly with one key.', keyTools: ['Vault', 'Decoy PIN', 'Auto-delete'] },
  { num: '04', role: 'Course and playlist collectors', headline: 'Download many, watch on your phone.', painPoint: 'Moving videos to your phone usually takes cables or slow uploads.', howSnaglyHelps: 'Queue videos in bulk, then scan a QR code to send them to your phone.', keyTools: ['Bulk', 'Schedule', 'QR to phone'] },
];

export interface ComparisonCategoryCard {
  category: string;
  tradeoffLabel: string;
  limitations: string[];
  highlighted?: boolean;
}

export const COMPARISON_CATEGORY_CARDS: ComparisonCategoryCard[] = [
  { category: 'Online download websites', tradeoffLabel: 'Ads and limits', limitations: ['You paste links and wait in queues', 'Pop-ups and low quality caps', 'No trimming or private storage'] },
  { category: 'Other extensions', tradeoffLabel: 'Basic only', limitations: ['Full video only, no trimming', 'Files show in your download history', 'No phone transfer or PIN lock'] },
  { category: 'Command-line tools', tradeoffLabel: 'Hard to use', limitations: ['Needs setup and typed commands', 'No visual preview', 'No Vault or phone QR'] },
  { category: 'Snagly', tradeoffLabel: 'Everything in one place', highlighted: true, limitations: ['Works right inside Chrome', 'Trim, crop, subtitles and bulk', 'Private Vault and PIN lock', 'Send to phone with a QR code'] },
];

export interface ExtraComparisonRow {
  capability: string;
  snagly: string;
  typicalExtensions: string;
  onlineAndCli: string;
}

export const EXTRA_COMPARISON_MATRIX: ExtraComparisonRow[] = [
  { capability: 'Trim before you download', snagly: 'Built in', typicalExtensions: 'Not included', onlineAndCli: 'Cut it afterwards' },
  { capability: 'Vertical and landscape crop', snagly: 'One click', typicalExtensions: 'Not included', onlineAndCli: 'Hard to do' },
  { capability: 'Subtitles and translation', snagly: 'Built in', typicalExtensions: 'Rarely', onlineAndCli: 'Separate tools' },
  { capability: 'Send to phone', snagly: 'QR code', typicalExtensions: 'Not included', onlineAndCli: 'Cable or upload' },
  { capability: 'Private Vault with PIN', snagly: 'Built in', typicalExtensions: 'Not included', onlineAndCli: 'Not included' },
  { capability: 'Bulk download', snagly: 'Built in', typicalExtensions: 'One by one', onlineAndCli: 'Manual' },
  { capability: 'Pause and resume', snagly: 'Yes', typicalExtensions: 'Starts over', onlineAndCli: 'Varies' },
];

export const COMPATIBILITY_BROWSERS = [
  { name: 'Google Chrome', note: 'Version 116+ (Side Panel & Popup)' },
  { name: 'Microsoft Edge', note: 'Full MV3 Side Panel support' },
  { name: 'Brave Browser', note: 'Shields-compatible local capture' },
  { name: 'Opera & Vivaldi', note: 'Desktop Chromium across Windows, macOS, Linux & ChromeOS' },
];

export const HONEST_LIMITATIONS = [
  { severity: 'red' as const, title: 'Protected videos cannot be saved', text: 'Videos protected by copy protection (DRM) will not download.' },
  { severity: 'red' as const, title: 'Some sites are not supported', text: 'YouTube, Netflix, Prime Video, Disney+, Max, Hulu, Hotstar, X and Reddit are not supported.' },
  { severity: 'amber' as const, title: 'Play the video first', text: 'If a video does not show up, press play or refresh the page.' },
  { severity: 'amber' as const, title: 'Only save what you are allowed to', text: 'Use Snagly only for videos you own or have permission to save.' },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Add Snagly to Chrome',
    description:
      'Add Snagly to Chrome, Edge, Brave, Opera or Vivaldi. No account needed. Press Alt+Shift+D to open it any time.',
  },
  {
    step: '02',
    title: 'Start on the Free plan',
    description:
      'Free gives you 3 downloads and 2 bulk downloads a day at up to 1080p, with trim and crop included while your credits last. No account needed.',
  },
  {
    step: '03',
    title: 'Upgrade to Pro when you need more',
    description:
      'Pick Monthly ($4.99), Yearly ($29.99) or Lifetime ($64.99) for unlimited downloads, 4K quality and phone QR straight from the detect window.',
  },
];

export const FAQ_ITEMS = [
  { q: 'Do I need to install anything else?', a: 'No. Just add Snagly to Chrome. To send a video to your phone, scan the QR code with your phone camera.' },
  { q: 'Is my data safe?', a: 'Yes. Your videos stay on your device. Snagly does not upload your videos anywhere.' },
  { q: 'What do I get on the Free plan?', a: 'Each day you get 3 downloads and 2 bulk downloads (up to 2 videos at a time) at up to 1080p. Trim and crop are free while your credits last. You can send a video to your phone after it has been saved.' },
  { q: 'Why can I not use the phone QR in the detect window on Free?', a: 'On Free, save the video first and then send it to your phone from your saved list. Pro lets you send straight from the detect window.' },
  { q: 'How much is Pro?', a: 'Monthly is $4.99, Yearly is $29.99 (about $2.50 a month) and Lifetime is $64.99 one time. Yearly is the best value for most people.' },
  { q: 'Can I cancel or get a refund?', a: 'Yes. Cancel Monthly or Yearly any time and keep Pro until the period ends. See the Refund Policy page or email support.' },
  { q: 'Which websites are not supported?', a: 'Protected videos and sites like YouTube, Netflix, Prime Video, Disney+, Max, Hulu, Hotstar, X and Reddit.' },
];

