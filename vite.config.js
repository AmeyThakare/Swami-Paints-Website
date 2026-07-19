import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // Ensures relative assets loading works everywhere (e.g. Vercel, GH Pages)
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false
  }
});
