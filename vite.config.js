import { defineConfig } from 'vite';
import { resolve } from 'path';

// GitHub Pages serves this repo from https://areefrasool.github.io/AreefRasool/,
// so every asset URL must be prefixed with `/AreefRasool/`.
// Override with VITE_BASE=/ when deploying to a root domain (e.g. Vercel).
export default defineConfig({
  root: '.',
  base: process.env.VITE_BASE ?? '/AreefRasool/',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'esbuild',
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
  preview: {
    port: 4173,
  },
});
