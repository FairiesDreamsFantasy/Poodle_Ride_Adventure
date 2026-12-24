/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

const SPDX_BUNDLE_BANNER =
  '/*! @license SPDX-License-Identifier: GPL-3.0-or-later | Artistic Assets: CC-BY-SA-4.0 | Poodle Ride Adventure (Fairies Dreams & Fantasy) */\n';

function enforceSpdxBannerPlugin() {
  return {
    name: 'enforce-spdx-license-banner',
    enforce: 'post' as const,
    generateBundle: {
      order: 'post' as const,
      handler(_options: unknown, bundle: Record<string, any>) {
        for (const fileName of Object.keys(bundle)) {
          const chunk = bundle[fileName];
          if (chunk && chunk.type === 'chunk' && typeof chunk.code === 'string') {
            if (!chunk.code.startsWith('/*! @license SPDX-License-Identifier: GPL-3.0-or-later')) {
              chunk.code = SPDX_BUNDLE_BANNER + chunk.code;
            }
          }
        }
      },
    },
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [
      react(),
      tailwindcss(),
      enforceSpdxBannerPlugin(),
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
          entryFileNames: 'Assets/JS/index.js',
          chunkFileNames: 'Assets/JS/[name].js',
          manualChunks(id) {
            const normalized = id.replace(/\\/g, '/');

            if (normalized.includes('/node_modules/')) {
              if (
                normalized.includes('/node_modules/react/') ||
                normalized.includes('/node_modules/react-dom/') ||
                normalized.includes('/node_modules/scheduler/')
              ) {
                return 'vendor_react';
              }
              if (
                normalized.includes('/node_modules/motion/') ||
                normalized.includes('/node_modules/framer-motion/')
              ) {
                return 'vendor_motion';
              }
              if (normalized.includes('/node_modules/lucide-react/')) {
                return 'vendor_icons';
              }
              if (normalized.includes('/node_modules/@google/genai/')) {
                return 'vendor_ai_sdk';
              }
              if (normalized.includes('/node_modules/three/')) {
                return 'vendor_three';
              }
              return 'vendor_misc';
            }

            // Lazy-loaded DRM enforcement UI (never loaded on compliant browsers or iPadOS)
            if (
              normalized.includes('/src/System/Security/Copyleft_Enforcement/Switch_Degradation') ||
              (normalized.includes('/src/System/Security/Copyleft_Enforcement/') &&
                !normalized.includes('/src/System/Security/Copyleft_Enforcement/General') &&
                !normalized.includes('/src/System/Security/Copyleft_Enforcement/Environment') &&
                !normalized.includes('/src/System/Security/Copyleft_Enforcement/Browsers_And_OS') &&
                !normalized.includes('/src/System/Security/Copyleft_Enforcement/Firmware_And_BIOS') &&
                !normalized.includes('/src/System/Security/Copyleft_Enforcement/Homebrew_And_Modded_Consoles') &&
                !normalized.includes('/src/System/Security/Copyleft_Enforcement/Open_Forks') &&
                !normalized.includes('/src/System/Security/Copyleft_Enforcement/DRM_Detectors') &&
                !normalized.includes('/src/System/Security/Copyleft_Enforcement/DRM_Media_Fingerprint'))
            ) {
              return 'security_copyleft_ui';
            }

            // Lazy-loaded modals & non-gameplay screens (kept out of initial iPadOS JSC RAM)
            if (normalized.includes('/src/System/Modal/Offline_Downloads')) {
              return 'modal_downloads';
            }
            if (normalized.includes('/src/System/Modal/Credits')) {
              return 'modal_credits';
            }
            if (normalized.includes('/src/System/Modal/Insert_AI')) {
              return 'modal_insert_ai';
            }
            if (normalized.includes('/src/System/Modal/Keyboard_Commands')) {
              return 'modal_keyboard';
            }
            if (normalized.includes('/src/System/Modal/Touch_Commands')) {
              return 'modal_touch_commands';
            }
            if (normalized.includes('/src/System/UI/Rider_Selection_Screen')) {
              return 'screen_rider_select';
            }
            if (normalized.includes('/src/System/UI/Initial_Mount_Selection_Screen')) {
              return 'screen_mount_select';
            }
            if (normalized.includes('/src/System/UI/Animal_Selection')) {
              return 'modal_poodle_select';
            }
            if (normalized.includes('/src/System/UI/Inventory/Menu')) {
              return 'modal_inventory';
            }
            if (
              normalized.includes('/src/System/AI/In-Game/Category/UI/Ads/Interstitial') ||
              normalized.includes('/src/System/Theme/Interstitial_Ad_Specific')
            ) {
              return 'screen_interstitial_ad';
            }
            if (normalized.includes('/src/System/UI/Play_Area/Final_Score')) {
              return 'screen_final_score';
            }

            // Deferred gameplay rendering pipeline, 44 Manor visual suites & character 2D/3D/POV renderers
            // (loaded on-demand ONLY when gameplay canvas or in-game poodle preview mounts)
            if (
              normalized.includes('/src/Arena/') ||
              normalized.includes('/src/System/AI/In-Game/Category/Arena/Architecture_3D/') ||
              normalized.includes('/src/System/AI/In-Game/Category/Visuals/Canvas/') ||
              normalized.includes('/src/System/AI/In-Game/Category/Visuals/Hybrid/') ||
              normalized.includes('/src/System/AI/In-Game/Category/Visuals/Lighting/') ||
              normalized.includes('/src/System/Engine/Science/Graphical_Renderer/') ||
              normalized.includes('/src/Courses/Poodle_Ride_Story_Book/StoryBookRenderer') ||
              /\/src\/Characters\/(Poodles|Riders)\/.*\/(Animations|3-D|POV)\//.test(normalized) ||
              /\/src\/Characters\/Poodles\/([^/]+|Classic\/White_Poodle)\/index\.tsx?$/.test(normalized)
            ) {
              return 'engine_canvas_render';
            }

            return undefined;
          },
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
