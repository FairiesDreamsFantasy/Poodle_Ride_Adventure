/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const verifyOutputOnly = process.argv.includes('--verify-output');
const errors = [];

function readText(relPath) {
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing required locked configuration file: ${relPath}`);
    return '';
  }
  return fs.readFileSync(fullPath, 'utf8');
}

function assertIncludes(content, relPath, expected, reason) {
  if (!content.includes(expected)) {
    errors.push(`[DRIFT] ${relPath}: missing "${expected}" (${reason})`);
  }
}

function assertNotIncludes(content, relPath, forbidden, reason) {
  if (content.includes(forbidden)) {
    errors.push(`[DRIFT] ${relPath}: contains forbidden "${forbidden}" (${reason})`);
  }
}

function verifyConfigurations() {
  // 1. vite.config.ts locked build structure
  const viteConfig = readText('vite.config.ts');
  if (viteConfig) {
    assertIncludes(viteConfig, 'vite.config.ts', "base: './'", 'relative base path required');
    assertIncludes(viteConfig, 'vite.config.ts', "outDir: 'Poodle_Ride_Adventure'", 'production build directory locked to Poodle_Ride_Adventure');
    assertIncludes(viteConfig, 'vite.config.ts', 'emptyOutDir: true', 'stale build asset cleanup must remain enabled');
    assertIncludes(viteConfig, 'vite.config.ts', "entryFileNames: 'Assets/JS/index.js'", 'deterministic non-hashed JS entry filename');
    assertIncludes(viteConfig, 'vite.config.ts', "chunkFileNames: 'Assets/JS/[name].js'", 'deterministic non-hashed JS chunk filename');
    assertIncludes(viteConfig, 'vite.config.ts', "'Assets/CSS/Game_Style.css'", 'deterministic CSS filename');
    assertIncludes(viteConfig, 'vite.config.ts', "'Assets/Images/[name][extname]'", 'deterministic image filenames');
    assertNotIncludes(viteConfig, 'vite.config.ts', '[hash]', 'random hashed filenames are forbidden in production build');
    assertNotIncludes(viteConfig, 'vite.config.ts', "outDir: 'Poodle_Ride_Adventure_Build'", 'legacy build directory must not drift back');
  }

  // 2. package.json locked scripts
  const pkgRaw = readText('package.json');
  if (pkgRaw) {
    try {
      const pkg = JSON.parse(pkgRaw);
      if (pkg.scripts?.start !== 'tsx server.ts') {
        errors.push(`[DRIFT] package.json: scripts.start must be "tsx server.ts" (got "${pkg.scripts?.start}")`);
      }
      if (!pkg.scripts?.build || !pkg.scripts.build.includes('vite build')) {
        errors.push('[DRIFT] package.json: scripts.build must execute vite build');
      }
      if (pkg.scripts?.lint !== 'tsc --noEmit') {
        errors.push(`[DRIFT] package.json: scripts.lint must be "tsc --noEmit" (got "${pkg.scripts?.lint}")`);
      }
      if (!pkg.scripts?.clean || !pkg.scripts.clean.includes('Poodle_Ride_Adventure')) {
        errors.push('[DRIFT] package.json: scripts.clean must target Poodle_Ride_Adventure');
      }
      if (pkg.license !== 'GPL-3.0-or-later') {
        errors.push(`[DRIFT] package.json: license must be "GPL-3.0-or-later" (got "${pkg.license}")`);
      }
    } catch (err) {
      errors.push(`[DRIFT] package.json: invalid JSON (${err.message})`);
    }
  }

  // 3. tsconfig.json locked compiler paths & exclusions
  const tsconfigRaw = readText('tsconfig.json');
  if (tsconfigRaw) {
    try {
      const tsconfig = JSON.parse(tsconfigRaw);
      if (!Array.isArray(tsconfig.include) || !tsconfig.include.includes('src')) {
        errors.push('[DRIFT] tsconfig.json: include must contain "src"');
      }
      if (!tsconfig.compilerOptions?.paths?.['@/*']) {
        errors.push('[DRIFT] tsconfig.json: compilerOptions.paths["@/*"] must remain configured');
      }
    } catch (err) {
      errors.push(`[DRIFT] tsconfig.json: invalid JSON (${err.message})`);
    }
  }

  // 4. server.ts locked build folder & anti-truncation hydration guard alignment
  const serverTs = readText('server.ts');
  if (serverTs) {
    assertIncludes(serverTs, 'server.ts', "const buildFolderName = \"Poodle_Ride_Adventure\"", 'production packager build folder');
    assertIncludes(serverTs, 'server.ts', "path.join(process.cwd(), 'Poodle_Ride_Adventure')", 'production static serving folder');
    assertIncludes(serverTs, 'server.ts', 'ensureWorkspaceHydrated', 'pre-Vite anti-truncation self-healing hydration hook');
  }

  readText('scripts/ensure_workspace_integrity.mjs');

  // 5. public/sw.js locked precache assets
  const swJs = readText('public/sw.js');
  if (swJs) {
    assertIncludes(swJs, 'public/sw.js', "'./Assets/CSS/Game_Style.css'", 'service worker CSS path');
    assertIncludes(swJs, 'public/sw.js', "'./Assets/JS/index.js'", 'service worker JS entry path');
  }

  // 6. .cpanel.yml and scripts/deploy_cpanel.sh alignment
  const cpanelYml = readText('.cpanel.yml');
  if (cpanelYml) {
    assertIncludes(cpanelYml, '.cpanel.yml', 'DEPLOYPATH=/home/fairiesd/public_html/Arcade/Poodle_Ride_Adventure', 'cPanel deployment target');
    assertIncludes(cpanelYml, '.cpanel.yml', '/bin/bash scripts/deploy_cpanel.sh', 'cPanel deployment script invocation');
  }

  const deploySh = readText('scripts/deploy_cpanel.sh');
  if (deploySh) {
    assertIncludes(deploySh, 'scripts/deploy_cpanel.sh', 'Poodle_Ride_Adventure/index.html', 'cPanel script must deploy from Poodle_Ride_Adventure/');
  }

  // 7. GitHub Actions workflow compatibility & CODEOWNERS (anti-drift)
  const codeowners = readText('.github/CODEOWNERS');
  if (codeowners) {
    assertIncludes(codeowners, '.github/CODEOWNERS', '/.github/', 'CODEOWNERS must protect .github directory');
    assertIncludes(codeowners, '.github/CODEOWNERS', '/package-lock.json', 'CODEOWNERS must protect package-lock.json');
  }

  const ciYml = readText('.github/workflows/ci.yml');
  if (ciYml) {
    assertIncludes(ciYml, '.github/workflows/ci.yml', 'pull_request:', 'main ruleset PR check trigger');
    assertIncludes(ciYml, '.github/workflows/ci.yml', '- main', 'main branch status check coverage');
    assertIncludes(ciYml, '.github/workflows/ci.yml', 'contents: read', 'CI status workflow must remain read-only on main');
    assertIncludes(ciYml, '.github/workflows/ci.yml', 'name: Verify Build & Config Lock', 'stable status check job name');
    assertIncludes(ciYml, '.github/workflows/ci.yml', "node-version: '22'", 'ci.yml Node.js version locked to 22');
  }

  const deployYml = readText('.github/workflows/deploy.yml');
  if (deployYml) {
    assertIncludes(deployYml, '.github/workflows/deploy.yml', '- Stable', 'automated build pipeline targets Stable branch');
    assertIncludes(deployYml, '.github/workflows/deploy.yml', 'TARGET_BRANCH="Stable"', 'automated build commits locked to Stable branch');
    assertIncludes(deployYml, '.github/workflows/deploy.yml', "node-version: '22'", 'deploy.yml Node.js version locked to 22');
    assertIncludes(deployYml, '.github/workflows/deploy.yml', 'Setup Node.js 22', 'deploy.yml Node.js step label aligned with Node 22');
    assertNotIncludes(deployYml, '.github/workflows/deploy.yml', 'HEAD:main', 'deploy.yml must never push automated commits to main');
    assertNotIncludes(deployYml, '.github/workflows/deploy.yml', '- main', 'deploy.yml push trigger must not run automated commits on main');
  }

  const actionsLock = readText('.github/workflows/actions.lock');
  if (actionsLock) {
    assertIncludes(actionsLock, '.github/workflows/actions.lock', "version: 'v0.0.3'", 'actions.lock schema version must remain v0.0.3');
    assertIncludes(actionsLock, '.github/workflows/actions.lock', "'.github/workflows/ci.yml':", 'actions.lock must track ci.yml');
    assertIncludes(actionsLock, '.github/workflows/actions.lock', "'.github/workflows/deploy.yml':", 'actions.lock must track deploy.yml');
    assertIncludes(actionsLock, '.github/workflows/actions.lock', "'actions/checkout@v4':", 'actions.lock must pin actions/checkout@v4');
    assertIncludes(actionsLock, '.github/workflows/actions.lock', "commit: 'sha1-11d5960a326750d5838078e36cf38b85af677262'", 'actions/checkout@v4 immutable SHA pin');
    assertIncludes(actionsLock, '.github/workflows/actions.lock', "'actions/setup-node@v4':", 'actions.lock must pin actions/setup-node@v4');
    assertIncludes(actionsLock, '.github/workflows/actions.lock', "commit: 'sha1-49933ea5288caeca8642d1e84afbd3f7d6820020'", 'actions/setup-node@v4 immutable SHA pin');
  }

  // 8. package.json <-> package-lock.json sync guard (prevents npm ci EUSAGE failures)
  const lockRaw = readText('package-lock.json');
  if (pkgRaw && lockRaw) {
    try {
      const pkg = JSON.parse(pkgRaw);
      const lock = JSON.parse(lockRaw);
      const rootPkgDeps = lock.packages?.['']?.dependencies || {};
      const rootPkgDevDeps = lock.packages?.['']?.devDependencies || {};
      for (const [dep, spec] of Object.entries(pkg.dependencies || {})) {
        if (rootPkgDeps[dep] !== spec) {
          errors.push(`[DRIFT] package-lock.json out of sync for dependency "${dep}": package.json="${spec}", package-lock.json="${rootPkgDeps[dep]}"`);
        }
      }
      for (const [dep, spec] of Object.entries(pkg.devDependencies || {})) {
        if (rootPkgDevDeps[dep] !== spec) {
          errors.push(`[DRIFT] package-lock.json out of sync for devDependency "${dep}": package.json="${spec}", package-lock.json="${rootPkgDevDeps[dep]}"`);
        }
      }
    } catch (err) {
      errors.push(`[DRIFT] package-lock.json: invalid JSON (${err.message})`);
    }
  }

  // 9. Check for leftover outdated zip or shadow build folder
  if (fs.existsSync(path.join(rootDir, 'poodle-ride-adventure.zip'))) {
    console.warn('⚠️ [WARNING] Outdated root archive poodle-ride-adventure.zip is present in workspace (delete from GitHub main to prevent re-sync).');
  }
  if (fs.existsSync(path.join(rootDir, 'Poodle_Ride_Adventure_Build'))) {
    errors.push('[DRIFT] Legacy shadow folder Poodle_Ride_Adventure_Build must not exist.');
  }

  // 10. Copyleft & Creative Commons License Integrity Lock (Anti-Apache/MIT Loophole)
  const rootLicense = readText('LICENSE');
  if (rootLicense) {
    assertIncludes(rootLicense, 'LICENSE', 'GNU GENERAL PUBLIC LICENSE', 'root LICENSE must be GNU GPL v3');
    assertIncludes(rootLicense, 'LICENSE', 'Version 3, 29 June 2007', 'root LICENSE must specify GPL Version 3');
  }

  const ccLicense = readText('LICENSE-CC-BY-SA-4.0');
  if (ccLicense) {
    assertIncludes(ccLicense, 'LICENSE-CC-BY-SA-4.0', 'Attribution-ShareAlike 4.0 International', 'root CC BY-SA 4.0 legal code required');
  }

  const licenseMd = readText('LICENSE.md');
  if (licenseMd) {
    assertIncludes(licenseMd, 'LICENSE.md', 'GPL-3.0-or-later', 'LICENSE.md must declare GPL-3.0-or-later');
    assertIncludes(licenseMd, 'LICENSE.md', 'CC-BY-SA-4.0', 'LICENSE.md must declare CC-BY-SA-4.0');
    assertNotIncludes(licenseMd, 'LICENSE.md', 'Licensed under the MIT License', 'MIT loophole in LICENSE.md is forbidden');
    assertNotIncludes(licenseMd, 'LICENSE.md', 'All rights reserved', 'conflicting All rights reserved clause in LICENSE.md is forbidden');
  }

  if (viteConfig) {
    assertIncludes(viteConfig, 'vite.config.ts', 'SPDX-License-Identifier: GPL-3.0-or-later', 'production bundle must preserve GPL-3.0-or-later banner');
  }
}

function verifyBuildOutput() {
  const buildDir = path.join(rootDir, 'Poodle_Ride_Adventure');
  const requiredOutputs = [
    'Poodle_Ride_Adventure/index.html',
    'Poodle_Ride_Adventure/Assets/JS/index.js',
    'Poodle_Ride_Adventure/Assets/CSS/Game_Style.css',
    'Poodle_Ride_Adventure/sw.js',
    'Poodle_Ride_Adventure/.htaccess',
  ];

  for (const rel of requiredOutputs) {
    if (!fs.existsSync(path.join(rootDir, rel))) {
      errors.push(`[OUTPUT] Missing expected predictable build output: ${rel}`);
    }
  }

  // Verify no hashed JS/CSS bundle files were emitted inside Poodle_Ride_Adventure/Assets
  const assetsDir = path.join(buildDir, 'Assets');
  if (fs.existsSync(assetsDir)) {
    const stack = [assetsDir];
    while (stack.length > 0) {
      const current = stack.pop();
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const full = path.join(current, entry.name);
        if (entry.isDirectory()) {
          stack.push(full);
        } else if (/\.(js|css)$/i.test(entry.name) && /-[a-zA-Z0-9_-]{8,}\.(js|css)$/i.test(entry.name)) {
          errors.push(`[OUTPUT] Detected hashed filename in production build: ${path.relative(rootDir, full)}`);
        }
      }
    }
  }

  // Verify production JS entry preserves the GPL-3.0-or-later copyleft banner
  const entryJsPath = path.join(rootDir, 'Poodle_Ride_Adventure/Assets/JS/index.js');
  if (fs.existsSync(entryJsPath)) {
    const head = fs.readFileSync(entryJsPath, 'utf8').slice(0, 512);
    if (!head.includes('SPDX-License-Identifier: GPL-3.0-or-later')) {
      errors.push('[OUTPUT] Poodle_Ride_Adventure/Assets/JS/index.js is missing the SPDX-License-Identifier: GPL-3.0-or-later banner');
    }
  }
}

if (verifyOutputOnly) {
  verifyBuildOutput();
} else {
  verifyConfigurations();
}

if (errors.length > 0) {
  console.error('❌ Build Configuration Drift Check Failed:');
  for (const e of errors) {
    console.error(`  - ${e}`);
  }
  process.exit(1);
}

console.log(
  verifyOutputOnly
    ? '✅ Production build output verified in Poodle_Ride_Adventure/ (non-hashed deterministic assets).'
    : '✅ All locked production build & YAML workflow configurations verified (zero drift).'
);
