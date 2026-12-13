import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://darshans-lab.com',
  base: '/',
  output: 'static',
  server: { host: true, port: 4321 },
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()], server: { strictPort: true } },
});
