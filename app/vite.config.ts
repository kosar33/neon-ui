import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

const isSingleFile = process.env.SINGLE_FILE === '1';

export default defineConfig({
  // Относительный base: './' гарантирует корректный MIME-тип JS-модулей как на корне ('/'),
  // так и на подпутях вроде GitHub Pages ('/<repo>/'), без 404 → text/html.
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    ...(isSingleFile
      ? [viteSingleFile()]
      : [
          VitePWA({
            registerType: 'prompt',
            includeAssets: [
              'icon.svg',
              'apple-touch-icon.png',
              'pwa-192x192.png',
              'pwa-512x512.png',
              'pwa-maskable-512x512.png',
            ],
            manifest: {
              id: './',
              name: 'Химия без зубрёжки · ПИМУ (46 дней)',
              short_name: 'Химия ПИМУ',
              description:
                'Автономный офлайн-тренажёр подготовки к экзамену по общей химии ПИМУ: 46 дней, 14 лабораторий, конструктор ОВР, FSRS-6/FIRe и 45 билетов.',
              theme_color: '#0b0b0f',
              background_color: '#0b0b0f',
              display: 'standalone',
              orientation: 'any',
              scope: './',
              start_url: './',
              lang: 'ru',
              icons: [
                {
                  src: 'pwa-192x192.png',
                  sizes: '192x192',
                  type: 'image/png',
                  purpose: 'any',
                },
                {
                  src: 'pwa-512x512.png',
                  sizes: '512x512',
                  type: 'image/png',
                  purpose: 'any',
                },
                {
                  src: 'pwa-maskable-512x512.png',
                  sizes: '512x512',
                  type: 'image/png',
                  purpose: 'maskable',
                },
              ],
            },
            workbox: {
              globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
              maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
              // Никогда не подменять JS/CSS/шрифты/картинки страницей index.html (защита от MIME text/html)
              navigateFallbackDenylist: [
                /^\/api\//,
                /\.(?:js|mjs|cjs|css|json|png|jpg|jpeg|svg|gif|webp|woff2?|ttf|ico|webmanifest|map)$/i,
              ],
              runtimeCaching: [
                {
                  urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|woff2?)$/,
                  handler: 'CacheFirst',
                  options: {
                    cacheName: 'static-assets-cache',
                    expiration: {
                      maxEntries: 120,
                      maxAgeSeconds: 60 * 60 * 24 * 30,
                    },
                  },
                },
              ],
            },
            // В dev-режиме SW отключён, чтобы избежать конфликтов dev-sw.js (module MIME) в Firefox и прокси;
            // в production (npm run build / GitHub Pages / preview) полноценный офлайн-SW активен.
            devOptions: {
              enabled: false,
            },
          }),
        ]),
  ],
  server: {
    port: 3000,
    host: '0.0.0.0',
    hmr: process.env.DISABLE_HMR !== 'true',
  },
  build: isSingleFile
    ? {
        assetsInlineLimit: 100_000_000,
        cssCodeSplit: false,
        reportCompressedSize: false,
      }
    : {
        reportCompressedSize: false,
      },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});