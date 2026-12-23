import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://rnrbiryani.com',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  build: { inlineStylesheets: 'auto' },
  redirects: { '/menu/': '/#menu', '/story/': '/#story', '/visit/': '/#outlets', '/press/': '/media/' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
