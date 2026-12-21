/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    base: './',
    build: {
      outDir: 'Poodle_Ride_Adventure',
      emptyOutDir: true,
      chunkSizeWarningLimit: 1500,
      rollupOptions: {
        output: {
          banner:
            '/*! @license SPDX-License-Identifier: GPL-3.0-or-later | Artistic Assets: CC-BY-SA-4.0 | Poodle Ride Adventure (Fairies Dreams & Fantasy) */',
          inlineDynamicImports: true,
          entryFileNames: 'Assets/JS/index.js',
          chunkFileNames: 'Assets/JS/[name].js',
          assetFileNames: (assetInfo) => {
            const name = assetInfo.name || '';
            const lower = name.toLowerCase();
            if (lower.endsWith('.css')) {
              if (lower === 'index.css' || lower === 'game_style.css') {
                return 'Assets/CSS/Game_Style.css';
              }
              return 'Assets/CSS/[name][extname]';
            }
            if (/\.(png|jpe?g|gif|svg|webp|ico|avif|bmp)$/i.test(lower)) {
              return 'Assets/Images/[name][extname]';
            }
            if (/\.(woff2?|ttf|otf|eot)$/i.test(lower)) {
              return 'Assets/Fonts/[name][extname]';
            }
            if (/\.(mp3|wav|ogg|m4a|flac|mp4|webm)$/i.test(lower)) {
              return 'Assets/Media/[name][extname]';
            }
            return 'Assets/[name][extname]';
          }
        }
      }
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
