import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import { fileURLToPath } from 'node:url';

const tailwindConfig = fileURLToPath(new URL('./tailwind.config.ts', import.meta.url));

export default defineConfig({
  css: {
    postcss: {
      plugins: [tailwindcss({ config: tailwindConfig }), autoprefixer()]
    }
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['offline.html'],
      manifest: {
        name: 'BolKhata — Voice Kirana Khata',
        short_name: 'BolKhata',
        description: 'Voice-first vernacular bookkeeping & inventory for Indian kirana shops',
        theme_color: '#1D4ED8',
        background_color: '#FFFFFF',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      },
      workbox: {
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [{
          urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
          handler: 'CacheFirst',
          options: { cacheName: 'google-fonts-cache', expiration: { maxEntries: 12, maxAgeSeconds: 60 * 60 * 24 * 365 } }
        }]
      }
    })
  ],
  build: {
    target: 'es2020',
    rollupOptions: { output: { manualChunks: { vendor: ['react', 'react-dom', 'zustand', 'dexie'] } } }
  }
});
