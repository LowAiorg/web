import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://lowai.org',
  build: {
    format: 'file'
  },
  outDir: 'dist',
  publicDir: 'public',
  compressHTML: false
});
