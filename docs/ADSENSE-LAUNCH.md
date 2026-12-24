# Launch checklist: Google AdSense approval

Ads are OFF in code (`src/lib/ads.config.ts`, `enabled: false`). Switch on only after approval.

## Before you apply
- [ ] Legal pages live and linked in the footer: Privacy, Terms, Cookies, Accessibility, Security
- [ ] About page with a real person and contact (done: Israel Aremu, hello@day2day.fun)
- [ ] Contact page works and the hello@day2day.fun inbox exists and is monitored
- [ ] Cookie bar works: accept, reject, change later from the footer "Cookie choices"
- [ ] 15 to 25 original blog posts with a real byline, date and sources. Thin or auto generated posts risk a "low value content" rejection, so review the daily auto posts
- [ ] Every tool page has an intro, steps, tips and FAQs (done)
- [ ] Site loads fast on mobile and navigation is clear (done)
- [ ] Custom domain (day2day.fun) rather than pages.dev (done)

## Apply
1. Add the site at adsense.google.com and add the verification snippet they give you, or use the `ads.txt` method.
2. Put the real publisher id into `public/ads.txt` (uncomment the line) and into `ADS.client`.
3. Wait for review (days to a few weeks). Do not click your own ads.

## After approval
1. In AdSense create 6 display units and paste their ids into `ADS.units`.
2. Set `enabled: true`. Turn spots on or off in `ADS.placements`.
3. In AdSense, create a Consent message for EEA, UK and Switzerland (Privacy and messaging) so Google's own consent tool covers those regions. Our banner covers everyone else.
4. Check every page type at phone and desktop widths. Ads must never sit near Download, Generate, Copy or Delete buttons.

## Policy risks to avoid
- No ad refresh, no autoplay sound, no popups, no sticky ads on desktop
- Never ask people to click ads. Never place ads where a misclick is likely
- Keep "Advertisement" labels
- Keep content original. The auto posts need editing and sources
- Keep privacy and cookie wording accurate

## Decisions still open
- Ad network confirmation (AdSense first, direct sponsors later)
- Analytics destination for `/api/e` counts (Cloudflare Analytics Engine, a Supabase table, or a provider)
- AI provider name on the privacy page (currently "an AI service provider")
- `SUPABASE_SERVICE_ROLE_KEY` secret on Cloudflare Pages to switch on self service account deletion
