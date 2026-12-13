import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
    target: ['es2019', 'safari13'],
    cssTarget: ['safari13'],
  },
  server: { host: true },
});
