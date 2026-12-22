import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import trailingSlash from './scripts/trailing-slash.mjs';
import { isSearchable, guideCitySlugs } from './src/data/franklin-guide.ts';

export default defineConfig({
  site: 'https://the615agent.com',
  integrations: [trailingSlash(), sitemap({ filter: (u) => { const parts = new URL(u).pathname.split('/').filter(Boolean); if (parts[0] === 'blog' && parts[1] === 'category') return false; /* thin archive pages stay out of Google */ if (!guideCitySlugs.includes(parts[0])) return true; return isSearchable(parts[0], parts.slice(1).join('/')); } })],
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'auto' },
});
