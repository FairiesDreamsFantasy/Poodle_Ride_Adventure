/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — 8-Point Scientific Offline Distro Verification Suite
 * Mirrors Opossum Ride Adventure's offline verification discipline.
 */
import fs from 'node:fs';
import path from 'node:path';

const targetDirArg = process.argv[2] || process.env.VITE_OFFLINE_OUT_DIR || 'dist-offline';
const outDir = path.resolve(process.cwd(), targetDirArg);
const failures = [];

function check(label, condition, detail) {
  if (condition) {
    console.log(`  [PASS] ${label}`);
  } else {
    console.error(`  [FAIL] ${label}: ${detail}`);
    failures.push(`${label}: ${detail}`);
  }
}

console.log(`Running 8-Point Scientific Offline Verification on ${path.relative(process.cwd(), outDir)}...`);

const indexHtmlPath = path.join(outDir, 'index.html');
const entryJsPath = path.join(outDir, 'Assets/JS/index.js');
const styleCssPath = path.join(outDir, 'Assets/CSS/Game_Style.css');
const licensePath = path.join(outDir, 'LICENSE');
const ccLicensePath = path.join(outDir, 'LICENSE-CC-BY-SA-4.0');
const versionPath = path.join(outDir, 'VERSION.txt');

const indexHtml = fs.existsSync(indexHtmlPath) ? fs.readFileSync(indexHtmlPath, 'utf8') : '';
const entryJsHead = fs.existsSync(entryJsPath) ? fs.readFileSync(entryJsPath, 'utf8').slice(0, 1024) : '';

// Test 1: Required offline files present
check(
  '1. Core offline files exist',
  fs.existsSync(indexHtmlPath) && fs.existsSync(entryJsPath) && fs.existsSync(styleCssPath),
  'Missing index.html, Assets/JS/index.js, or Assets/CSS/Game_Style.css'
);

// Test 2: Classic non-module file://-safe script loading
check(
  '2. Classic non-module script loading (zero CORS / modulepreload)',
  !/type=["']module["']/i.test(indexHtml) &&
    !/rel=["']modulepreload["']/i.test(indexHtml) &&
    !/\bcrossorigin\b/i.test(indexHtml) &&
    /<script\s+defer/i.test(indexHtml),
  'index.html must use <script defer> with no type="module", crossorigin, or modulepreload'
);

// Test 3: Offline distro runtime bootstrap flags injected
check(
  '3. Offline distro bootstrap flags present',
  indexHtml.includes('window.__POODLE_OFFLINE_DISTRO__=true') &&
    indexHtml.includes('window.__POODLE_DISTRO_TARGET__='),
  'index.html is missing __POODLE_OFFLINE_DISTRO__ or __POODLE_DISTRO_TARGET__'
);

// Test 4: Zero external CDN stylesheet or script tags in offline index.html
check(
  '4. Zero external network script/stylesheet dependencies',
  !/<(?:script|link)[^>]+(?:src|href)=["']https?:\/\//i.test(indexHtml),
  'Detected external http(s) script or stylesheet reference in offline index.html'
);

// Test 5: Deterministic non-hashed asset filenames
let hashedFound = null;
const assetsDir = path.join(outDir, 'Assets');
if (fs.existsSync(assetsDir)) {
  const stack = [assetsDir];
  while (stack.length > 0) {
    const cur = stack.pop();
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (/\.(js|css)$/i.test(entry.name) && /-[a-zA-Z0-9_-]{8,}\.(js|css)$/i.test(entry.name)) {
        hashedFound = path.relative(outDir, full);
      }
    }
  }
}
check('5. Zero hashed JS/CSS filenames', !hashedFound, `Found hashed asset: ${hashedFound}`);

// Test 6: VERSION.txt aligned with package.json
const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8'));
const versionTxt = fs.existsSync(versionPath) ? fs.readFileSync(versionPath, 'utf8') : '';
check(
  '6. VERSION.txt present and aligned',
  versionTxt.includes(pkg.version),
  `VERSION.txt missing or does not contain version ${pkg.version}`
);

// Test 7: Offline ad-policy (ad-free for non-Ubuntu distros, intact for Ubuntu) & clean offline Landing Page
const adPolicySrc = fs.readFileSync(
  path.join(process.cwd(), 'src/System/AI/In-Game/Category/UI/Ads/Policy/index.tsx'),
  'utf8'
);
const landingSrc = fs.readFileSync(
  path.join(process.cwd(), 'src/System/Registry/Landing_Page/LandingPageContainer.tsx'),
  'utf8'
);
const isUbuntuDebTarget = /window\.__POODLE_DISTRO_TARGET__=["']linux-ubuntu-deb["']/.test(indexHtml);
check(
  isUbuntuDebTarget
    ? '7. Ubuntu .deb interstitial ad retention & offline Landing Page link removal verified'
    : '7. Offline interstitial ad exclusion & clean offline Landing Page verified',
  adPolicySrc.includes('OFFLINE_DISTRO_EXEMPT') &&
    adPolicySrc.includes('isInterstitialAdExemptDistro()') &&
    landingSrc.includes('{!offlineDistro && <LandingPageNavigation />}') &&
    landingSrc.includes('{!offlineDistro && <LandingPageFooter />}'),
  'Missing isInterstitialAdExemptDistro() policy guard or offline Landing Page nav/footer removal'
);

// Test 8: Copyleft GPL-3.0-or-later & CC-BY-SA-4.0 integrity check
const gplText = fs.existsSync(licensePath) ? fs.readFileSync(licensePath, 'utf8') : '';
check(
  '8. Copyleft GPL-3.0-or-later & CC-BY-SA-4.0 licenses preserved',
  entryJsHead.includes('SPDX-License-Identifier: GPL-3.0-or-later') &&
    gplText.includes('GNU GENERAL PUBLIC LICENSE') &&
    fs.existsSync(ccLicensePath),
  'Missing GPL-3.0-or-later bundle banner, LICENSE, or LICENSE-CC-BY-SA-4.0'
);

if (failures.length > 0) {
  console.error(`\n❌ Offline verification failed (${failures.length} error(s)).`);
  process.exit(1);
}
console.log('\n✅ All 8 scientific offline distribution tests passed.');
