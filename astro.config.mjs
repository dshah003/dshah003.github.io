import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://darshans-lab.com',
  output: 'static',
  server: { host: true, port: 4321 },
  devToolbar: { enabled: false },
  integrations: [react(), mdx()],
  vite: { plugins: [tailwindcss()], server: { strictPort: true } },
});
