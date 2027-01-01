/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

const SPDX_BUNDLE_BANNER =
  '/*! @license SPDX-License-Identifier: GPL-3.0-or-later | Artistic Assets: CC-BY-SA-4.0 | Poodle Ride Adventure Offline Distro (Fairies Dreams & Fantasy) */\n';

const DISTRO_TARGET = process.env.VITE_DISTRO_TARGET || 'offline-html';
const OUT_DIR = process.env.VITE_OFFLINE_OUT_DIR || 'dist-offline';

function offlineHtmlPostProcessPlugin() {
  return {
    name: 'pra-offline-distro-postprocess',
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
    transformIndexHtml(html: string) {
      const targetJson = JSON.stringify(DISTRO_TARGET);
      const bootstrapScript = `<script>window.__POODLE_OFFLINE_DISTRO__=true;window.__POODLE_DISTRO_TARGET__=${targetJson};</script>`;
      let out = html
        .replace(/<link[^>]*rel=["']modulepreload["'][^>]*>\s*/gi, '')
        .replace(/\s+crossorigin(?:=["'][^"']*["'])?/gi, '')
        .replace(/<script\s+type=["']module["']/gi, '<script defer');
      if (out.includes('</head>')) {
        out = out.replace('</head>', `  ${bootstrapScript}\n  </head>`);
      } else {
        out = bootstrapScript + '\n' + out;
      }
      return out;
    },
    closeBundle() {
      const rootDir = process.cwd();
      const outAbs = path.resolve(rootDir, OUT_DIR);
      if (!fs.existsSync(outAbs)) return;

      for (const file of ['LICENSE', 'LICENSE-CC-BY-SA-4.0', 'LICENSE.md']) {
        const srcPath = path.join(rootDir, file);
        if (fs.existsSync(srcPath)) {
          fs.copyFileSync(srcPath, path.join(outAbs, file));
        }
      }

      try {
        const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
        fs.writeFileSync(
          path.join(outAbs, 'VERSION.txt'),
          `Poodle Ride Adventure\nVersion: ${pkg.version || '0.9.9.9.2'}\nTarget: ${DISTRO_TARGET}\nLicense: GPL-3.0-or-later / CC-BY-SA-4.0\n`,
          'utf8'
        );
      } catch {
        // Non-fatal metadata emit
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), offlineHtmlPostProcessPlugin()],
  base: './',
  define: {
    'import.meta.env.VITE_OFFLINE_DISTRO': JSON.stringify('true'),
    'import.meta.env.VITE_DISTRO_TARGET': JSON.stringify(DISTRO_TARGET),
  },
  build: {
    outDir: OUT_DIR,
    emptyOutDir: true,
    chunkSizeWarningLimit: 8000,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        format: 'iife',
        name: 'PoodleRideAdventureOffline',
        inlineDynamicImports: true,
        banner: SPDX_BUNDLE_BANNER.trim(),
        entryFileNames: 'Assets/JS/index.js',
        assetFileNames: (assetInfo) => {
          const name = assetInfo.name || '';
          const lower = name.toLowerCase();
          if (lower.endsWith('.css')) {
            return 'Assets/CSS/Game_Style.css';
          }
          if (/\.(png|jpe?g|gif|svg|webp|ico|avif|bmp)$/i.test(lower)) {
            return 'Assets/Images/[name][extname]';
          }
          if (/\.(woff2?|ttf|otf|eot)$/i.test(lower)) {
            return 'Assets/Fonts/[name][extname]';
          }
          return 'Assets/[name][extname]';
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
