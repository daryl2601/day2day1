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
- Headlines: Bodoni Moda (classic high-contrast serif). Body and UI: Hanken Grotesk. Times and labels: IBM Plex Mono. All self-hosted through Fontsource, so there are no Google Fonts requests.
- Cursor: a small sundial pin on desktop. Its shadow swings and stretches with the sun in the sky as you scroll, and the pin turns hollow over links. Touch devices and reduced-motion users get the normal cursor.
