# day2day.fun

A scroll-driven landing page where one day (dawn to night) plays out as you scroll, with five tiny working demo tools, plus signup, login, email confirmation and password reset.

**Stack (all free tiers):** Astro + React islands, GSAP + Lenis, raw WebGL shader sky (no 3D library), Supabase Auth, Resend (as Supabase's SMTP), Cloudflare Pages.
**Your only cost:** the domain.

```
npm install
cp .env.example .env     # fill in the two Supabase values
npm run dev              # http://localhost:4321
npm run build            # outputs ./dist
```

Without keys the site still runs; the signup card shows "Preview mode".

---

## 1. Supabase (accounts), free

1. Create a project at supabase.com.
2. **Project Settings > API**: copy the *Project URL* and the *anon public* key into `.env` (and later into Cloudflare).
3. **Authentication > URL Configuration**
   - Site URL: `https://day2day.fun`
   - Redirect URLs (add all): `https://day2day.fun/welcome`, `https://day2day.fun/reset-password`, `http://localhost:4321/welcome`, `http://localhost:4321/reset-password`
   - If you want Cloudflare preview deployments to work, also add `https://*.day2day.pages.dev/**` (use your real Pages project name).
4. **Authentication > Providers > Email**: keep *Confirm email* ON.

## 2. Resend (emails), free tier

1. Create an account at resend.com, then **Domains > Add Domain** and enter `day2day.fun`.
2. Add the DNS records Resend shows (SPF, DKIM, and optionally DMARC) in Cloudflare DNS. Set the records to **DNS only** (grey cloud). Wait until the domain shows *Verified*.
3. **API Keys > Create API Key** with "Sending access".
4. In Supabase go to **Authentication > Emails > SMTP Settings** (or Project Settings > Auth) and turn on custom SMTP:
   - Host: `smtp.resend.com`
   - Port: `465`
   - Username: `resend`
   - Password: your Resend API key
   - Sender email: `hello@day2day.fun` (must be on the verified domain)
   - Sender name: `day2day`
5. In Supabase, raise the email rate limit under **Authentication > Rate Limits** if you expect bursts (the built-in default is very low until custom SMTP is on).

Supabase now sends the **confirmation** and **password reset** emails *through* Resend. The site calls Supabase; it never holds a Resend secret, so nothing sensitive is in the browser.

### Make the emails look like day2day
**Authentication > Emails > Templates** lets you paste HTML for "Confirm signup" and "Reset password". Keep the `{{ .ConfirmationURL }}` placeholder in the button link.

## 3. Cloudflare Pages (hosting), free

1. Push this folder to a GitHub repo.
2. Cloudflare dashboard > **Workers & Pages > Create > Pages > Connect to Git**.
3. Build settings
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Output directory: `dist`
   - Environment variable `NODE_VERSION` = `22`
4. **Settings > Variables and secrets**: add `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `PUBLIC_SITE_URL=https://day2day.fun` (for both Production and Preview). Redeploy after adding them, because Astro bakes `PUBLIC_` values in at build time.
5. **Custom domains > Set up a custom domain**: `day2day.fun` (and `www`). If the domain is already on Cloudflare DNS this is one click.

The anon key is designed to be public. Never put the Supabase `service_role` key or your Resend API key in this project's environment variables.

## 4. Test the flows

| Flow | What should happen |
|---|---|
| Sign up | "Confirm your email" panel, email arrives from your Resend domain, link opens `/welcome` showing "You're confirmed" |
| Log in | Card switches to "You're on the list" |
| Forgot password | Login tab > Forgot? > email arrives, link opens `/reset-password`, set a new password |
| Expired link | `/reset-password` shows "This link has expired" with a retry button |

## Notes on the design

- **Scrolltide / ScrollShaders**: scroll-driven storytelling and a shader background. Here a ~3 KB raw-WebGL fragment shader paints the sky, and its palette, sun and stars are driven by which chapter you are in.
- **affectUI**: tiny, purposeful interaction components (rings, segmented controls, tilt cards, rolling states).
- **footer.design**: the oversized outlined wordmark footer.
- **cta.gallery**: one clear CTA repeated, magnetic buttons, a single focused signup card at the end of the story.
- **Performance**: the shader renders at ~40% resolution, pauses when the tab is hidden, and falls back to a CSS gradient without WebGL. `prefers-reduced-motion` turns off smooth scroll, text animation and the animated grain.

## Local time and Smart Add

- **Live time:** the sky, the clock and the greeting start at the visitor's own device clock (`new Date()`, no location permission, nothing sent anywhere). The "Live time / Story time" pill toggles between that and a fixed dawn start. Scrolling still plays the full story.
- **Smart Add** (the box in the hero) turns a sentence into an action: "spent 3k on dinner" logs a spend, "focus 45 min" starts the timer, "feeling tired" sets the mood, "ran for 20 minutes" ticks a habit, "call mum tomorrow" adds a task. Suggestions change with the time of day. It runs entirely in the browser (`src/lib/intent.ts`): free and private, but it is rules, not an AI, so unusual phrasing becomes a plain note on the list.

### Swapping in a bigger AI (optional, later)
The UI only talks to an `IntentProvider` (`src/lib/intent.ts`). To use an AI model, set `PUBLIC_INTENT_ENDPOINT` to a URL you control that accepts `POST {text, part, timeZone}` and returns one JSON intent, for example `{"kind":"spend","amount":3000,"cat":"food","currency":""}`. Responses are validated and clamped by `sanitizeIntent`, and any failure or 4-second timeout falls back to the on-device parser. Keep provider keys in the endpoint (for example a Cloudflare Pages Function), never in this project's `PUBLIC_` variables.

Notes on Copilot specifically: GitHub's Copilot SDK (generally available since June 2026) is a server-side library whose free tier is for personal use; a public website would need a paid plan or your own provider key, and it cannot run inside a static Pages site. Cloudflare Workers AI has a free daily allowance and sits next to your hosting, so it is the natural first thing to try. Check current limits before relying on either.

## Animations made in Stewdio
The file "day2day brand and explainers" holds an animated logo reveal, a Smart Add explainer and a habit-ring UI demo. Export them from Stewdio (video or GIF) and drop them into `public/` to use on the site.

## What to build next
Dashboard route behind login, per-user habit sync in Supabase (with Row Level Security), PWA/offline mode, Turnstile on the signup form (free) if bots appear.

The privacy and terms pages are starter text. Have them reviewed before launch.

## Type & cursor
Headlines: Bricolage Grotesque with a cream-to-lavender blend. Body: Hanken Grotesk. Cursor: a pointing hand on desktop.

## The real app: /today

`/today` is the working product, not a demo. It detects where you are, reads the live forecast, air quality and sun times, and lets you drag through the next 24 hours: the sky, rain, snow, fog and storms on screen all follow the real forecast for your place, and the advice cards change with each hour. It also lists cafés, parks, pharmacies and shops near you, builds a plan, and holds your habits, focus timer, spending, list and mood.

How location works (all free, no keys):
- Approximate place: `functions/api/context.ts` returns Cloudflare's network-based city. No permission prompt, city-level only.
- Exact place: only after the person presses "Use my exact location". Rounded to about 100 m and stored in their browser (`d2dloc-place`, never synced).
- Or type a city (Open-Meteo geocoder).
- Weather and air: Open-Meteo. Place names and nearby places: OpenStreetMap (Nominatim, Overpass). Both are free public services with fair-use limits, so keep traffic modest and keep the attribution in the page footer.

### One-time setup for accounts, sync and AI
1. **Sync:** Supabase > SQL Editor > paste `supabase/schema.sql` > Run. One private row per person, protected by row-level security.
2. **Cerebras (Google AI Studio):** Cloudflare Pages > your project > Settings > Variables and Secrets > add `CEREBRAS_API_KEY` as an **encrypted** secret. Optional `CEREBRAS_MODEL` (default `gemini-3.5-flash-lite`). Redeploy.
3. The two functions (`/api/plan`, `/api/intent`) only answer signed-in people (they verify the Supabase token), so strangers cannot spend your key. The key never reaches the browser.
4. The Functions read the same `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` variables you already set.

Free-tier limits for Cerebras change; check your own limits in Google AI Studio (aistudio.google.com/rate-limit). If the limit is hit or the key is missing, the app quietly falls back to the on-device planner and parser.

### How sync works
The habits, list, spending and mood data live in your browser first (works offline). When signed in, those four keys are mirrored into one `user_state` row; the newest write per key wins. Two devices editing the same list at the same moment can overwrite each other's last change.

## Dayo, the wish spirit
An original character (SVG drawn in code, no images) who flies in once a day, perches bottom-left and asks for a wish. Tapping him opens a small panel with today's whisper, five quick wishes and a free-text box. Replies are a warm line plus one tiny step that can be added to the list.
- Works offline: `src/lib/genie.ts` holds all the words and a keyword classifier.
- Signed-in people get Cerebras-written replies via `functions/api/wish.ts` (falls back to the on-device ones).
- If a wish sounds like self-harm, Dayo never gives motivation lines. He shows a caring message that points to a trusted person and local emergency services, and the AI is not called.
- "Let Dayo rest for today" hides him until tomorrow. Reduced-motion users get him perched with no flying or sparkles.

## Dayo chat, SEO and extra env vars
- `/api/chat` is Dayo's conversation (Cerebras, optional Google Search grounding). `/api/health` shows which secrets are set; while signed in, `/api/health?probe=1` makes one real Cerebras call and shows Google's answer.
- `/api/contact` (optional): set `RESEND_API_KEY` and `CONTACT_TO` as Cloudflare Secrets. Without them the form opens the visitor's email app.
- Optional build vars: `PUBLIC_GSC_VERIFICATION` (Search Console meta tag), `PUBLIC_CF_ANALYTICS_TOKEN` (Cloudflare Web Analytics), `PUBLIC_CONTACT_EMAIL`.
- SEO: sitemap.xml, robots.txt, llms.txt, JSON-LD (Organization, WebSite, FAQPage, HowTo, Article, Breadcrumb), canonical and Open Graph on every page. Account pages are noindex.

## v8 additions
Weekly recap and share card, reminders (local, fire while the app is open), share buttons on blog posts, invite link (`?ref=`), wish wall (run the new block at the end of `supabase/schema.sql`; approve wishes in Table Editor by setting `approved` to true), 7 more blog posts in `src/lib/site.ts`.

## v10: 3D + welcome popup
`src/scripts/scene3d.ts` (three.js, lazy-loaded on the landing page only). `LeadPopup.tsx` collects emails into `public.leads` (run the new SQL block; export leads from Supabase Table Editor), then opens `/fresh-start`.

## v11
Mood orbs and skyline chart (Mood.tsx), redesigned header, Father Christmas (SantaArt/SantaChat, `/api/santa`, offline fallback in `src/lib/santa.ts`), blog covers (`public/blog/*.svg`), Article layout with takeaways, contents and reading bar. Blog post extras live in `EXTRA` in `src/lib/site.ts`.

## v12
`/api/lead` stores marketing leads (needs the leads SQL blocks; optional `RESEND_API_KEY` emails the kit, `CONTACT_FROM`, `SITE_URL`). Sign-up has an opt-in checkbox that also saves a lead. `/api/health` reveals nothing unless signed in. No AI vendor is named anywhere in the UI.

## v13: Free tools hub
Ten no-login tools at `/tools` (habit tracker, Pomodoro + ambient sound, invoice PDF, WhatsApp link, daily word, daily trivia, wheel + giveaway picker, savings goal NGN/USD/GBP/CAD, split bill, data estimator). Data stays in the browser (localStorage). Pin favourites to the homepage bar. Every tool page carries a 400+ word guide and FAQ.
`/api/assist` powers the optional "Ask Dayo" helper (signed-in only, uses the same `CEREBRAS_API_KEY` Cloudflare secret, never exposed to the browser).
Optional: set `PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXX` as a build variable only after AdSense approval, and add `public/ads.txt` with your publisher line.

## v14: seasonal greetings + daily sourced blog
- Festive toggle, snow and Father Christmas are gone. `SeasonGreeting` shows a designed card once per visit on real occasions (New Year, Valentine's, Ramadan, Eid, Easter, Workers' Day, Children's Day, Democracy Day, Independence Day, Christmas). Dates live in `src/lib/seasons.ts`; preview any with `/?greet=eidfitr`.
- `scripts/generate-posts.mjs` + `.github/workflows/daily-posts.yml` write one lifestyle, one entertainment and one world-news post every day (06:00 UTC), grounded with Google Search, with credited sources and photos (Pixabay if `PIXABAY_API_KEY` is set, then Pexels if `PEXELS_API_KEY` is set, otherwise Wikimedia Commons free licences, otherwise a branded cover). Posts are saved as JSON in `src/data/auto/` and the commit triggers a Cloudflare rebuild.
- Setup: GitHub repo → Settings → Secrets and variables → Actions → add `CEREBRAS_API_KEY` (and optionally `PEXELS_API_KEY`). Then Actions → "Daily blog posts" → Run workflow for the first batch. Also Settings → Actions → General → Workflow permissions → Read and write.
- Add `POSTS_PER_CATEGORY` (1 to 3) as an env in the workflow to publish more per day.


## v15: AI provider is now Cerebras
- Cloudflare Pages secret `CEREBRAS_API_KEY` (replaces `CEREBRAS_API_KEY`). Optional `CEREBRAS_MODEL` (default `gpt-oss-120b`).
- GitHub Actions secret `CEREBRAS_API_KEY` for the daily blog writer. Cerebras has no web-search feature, so the writer now reads public RSS feeds, picks a story, downloads those articles and writes an original summary. Sources credited are the real articles it read. Edit the feed lists at the top of `scripts/generate-posts.mjs`, or set `FEEDS_JSON`.
- Dayo can no longer look things up online; it says so when a question needs live information.

## v16: problem-solver tools
Eight new tools: Say It Right (messages, with Pidgin), CV Line Booster, What's for Dinner, Market List & Budget, House Chore Rota, Kind Act of the Day, Kind Note Card, Gratitude Jar. Calculators and templates work offline for everyone; the "Ask Dayo" buttons (`/api/assist`) need a signed-in user and a `CEREBRAS_API_KEY`. Content lives in `src/lib/` (`sayit.ts`, `dishes.ts`, `kind.ts`, `tools2.ts`).
