/**
 * Vite configuration
 * base: './' makes the built game work from ANY folder or sub-path
 * (GitHub Pages, Netlify, itch.io, a USB stick...).
 */
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    port: 5173,
    open: true,
    host: true            // also reachable from your phone on the same Wi-Fi
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    chunkSizeWarningLimit: 2000, // Phaser is a big library — that is normal
    rollupOptions: {
      output: {
        // keep Phaser in its own cached file
        manualChunks: { phaser: ['phaser'] }
      }
    }
  }
});
