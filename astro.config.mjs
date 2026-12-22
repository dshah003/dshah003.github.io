import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { themeInit } from './src/scripts/theme-init.mjs';

const sha256 = (text) => 'sha256-' + createHash('sha256').update(text).digest('base64');

// DASH (public/dash/dash.js) puts one <style> in its shadow DOM; hash whatever the bundle holds.
const dashStyle = readFileSync(new URL('./public/dash/dash.js', import.meta.url), 'utf8').match(/<style>([\s\S]*?)<\/style>/);
if (!dashStyle) throw new Error('public/dash/dash.js: shadow DOM <style> not found; update the CSP style hash.');

export default defineConfig({
  site: 'https://darshans-lab.com',
  output: 'static',
  server: { host: true, port: 4321 },
  devToolbar: { enabled: false },
  integrations: [
    react(),
    mdx(),
    // sitemap-index.xml for search engines; the 404 page stays out (it is also noindex).
    sitemap({ filter: (page) => !/\/404\/?$/.test(new URL(page).pathname) }),
  ],
  // Content-Security-Policy <meta> for production builds. Astro hashes its own inline scripts and
  // styles; everything else must come from this origin or be listed here.
  security: {
    csp: {
      directives: ["object-src 'none'", "base-uri 'self'", "form-action 'self'"],
      scriptDirective: {
        resources: ["'self'", 'https://static.cloudflareinsights.com'],
        // Astro doesn't hash is:inline scripts, so the early theme script is hashed here.
        hashes: [sha256(themeInit)],
      },
      styleDirective: {
        // Shiki code highlighting writes style="" attributes. Attributes can only carry CSS, so
        // allowing them inline (style-src-attr only) keeps highlighting without opening scripts.
        resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }],
        hashes: [sha256(dashStyle[1])],
      },
    },
  },
  vite: { plugins: [tailwindcss()], server: { strictPort: true } },
});
