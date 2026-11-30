# Snagly website live kaise karein (Vercel)

## 1. Database jodein (credits yahin save honge)
Vercel project → **Storage / Marketplace** → **Upstash Redis** → project se connect karein.
Isse `KV_REST_API_URL` aur `KV_REST_API_TOKEN` (ya `UPSTASH_REDIS_REST_*`) apne aap aa jaate hain.

## 2. Environment variables (Settings → Environment Variables)

| Naam | Value | Zaroori |
|---|---|---|
| `DEVICE_SECRET` | 32+ random characters (`openssl rand -hex 32`). Baad me badlenge to sab devices reset ho jayenge | Haan |
| `EARN_MODE` | `off` (default), `timer` (bina ad, sirf wait; testing ke liye), `applixir` (rewarded video) | Nahi |
| `APPLIXIR_API_KEY` | AppLixir dashboard se; iske bina `applixir` mode `off` rahta hai | Ad mode me |
| `CREDITS_PER_AD` | default `1` | Nahi |
| `EARN_MIN_SECONDS` | default timer 15, applixir 5 | Nahi |
| `EXTENSION_IDS` | default store ID. Unpacked testing ke liye: `eabjfnlogjgafmbnjiohbodeknohpccj,<test-id>` | Testing me |
| `NEW_DEVICES_PER_IP` | default `5` per din; isse zyada naye devices ko us din free quota nahi milta | Nahi |

## 3. Deploy
Code push/upload karein aur redeploy karein (env badalne ke baad bhi redeploy zaroori hai).
`snagly.video` ko **primary domain** rakhein (www par redirect nahi), kyunki extension `https://snagly.video/api/credits` call karta hai.
`npm run dev` me `/api` nahi chalta; local test ke liye `vercel dev` use karein.

## 4. Live hone ke baad check karein
- Home page par dono "Advertisement" box me ad aata hai. Na aaye to ad blocker band karein aur Adsterra dashboard me domain approval dekhein.
  Agar tab bhi khali rahe, `src/components/SponsoredAd.tsx` se `sandbox=...` line hata kar dekhein (isse ad ko page redirect karne ki chhoot mil sakti hai).
- `/ads/banner.html` seedha kholne par bhi banner dikhna chahiye.
- Updated extension se "Earn more credits" → credit judta hai → panel me dikhta hai.

## Rewarded ads ke baare me
- `/earn` par Adsterra **na** lagayein: Adsterra incentivized traffic mana karta hai.
- AppLixir ki site ke hisaab se naye publisher ke liye 100,000 monthly impressions chahiye. Apply karne se pehle confirm karein; `ads.txt` bhi unke dashboard se lekar `public/ads.txt` me daalna hoga.
- Abhi credit browser ke "ad complete" signal par judta hai (server sirf minimum time aur ek-session check karta hai).
  Koi technical user bina ad dekhe credit le sakta hai. Ise band karne ke liye AppLixir ka signed server callback lagana hoga (format unke dashboard/support se).

## Bypass: kya ruka, kya nahi
- Ruka: uninstall/reinstall, clock badalna, extension storage edit, jaldi-jaldi click.
- Nahi ruka: cookies **aur** extension data dono saaf karna (IP limit se kuch had tak), naya browser profile/doosra network, extension ka code badalna. Poora rokne ke liye login chahiye.

## Pro
Website par Pro "Coming soon" hai. Jab extension me Pro unlock ban jaaye: `src/data/snaglyData.ts` me checkout links bharein, `proAvailable: true` karein aur "coming soon" wale text update karein.

Note: Vercel ka Hobby plan non-commercial use ke liye hai; ads ke saath apna plan check karein.
