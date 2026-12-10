import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// Fully static output: deploys to Cloudflare Pages with no adapter and no server cost.
// Auth runs in the browser against Supabase; Resend sends the emails via Supabase SMTP.
export default defineConfig({
  site: 'https://day2day.fun',
  output: 'static',
  integrations: [react()],
  build: { inlineStylesheets: 'auto' },
});
