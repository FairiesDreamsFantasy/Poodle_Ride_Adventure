/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

export const REPO_URL = 'https://github.com/FairiesDreamsFantasy/Poodle_Ride_Adventure.git';
export const REPO_BRANCH = 'main';
export const MIN_EXPECTED_SRC_FILES = 7500;

export const CRITICAL_SENTINEL_FILES = [
  'index.html',
  'vite.config.ts',
  'tsconfig.json',
  'public/sw.js',
  'src/app.tsx',
  'src/main.tsx',
  'src/index.css',
  'src/GameContext.tsx',
  'src/types.ts',
  'src/Levels/index.tsx',
  'src/Characters/Primary_Characters/index.tsx',
  'src/Characters/Poodles/Abigay_Rose_Kone/Poodle.tsx',
  'src/System/Index/index.tsx',
  'src/System/UI/Play_Area/index.tsx',
  'src/System/Visuals/Resolution/index.tsx',
  'src/System/Visuals/Resolution/SD/index.tsx',
  'src/System/Visuals/Resolution/ResolutionTierRegistry.ts',
];

const SHADOW_ROOT_ENTRIES = [
  'workspace',
  'Poodle_Ride_Adventure_Build',
  'Poodle_Ride_Adventure_Temp_Build',
  'Poodle_Ride_Adventure_Production.zip',
  'Poodle_Ride_Adventure_Source.zip',
  'poodle-ride-adventure.zip',
  'public/public',
  'scripts/scripts',
  'dist',
  '.DS_Store',
];

const HYDRATE_DIRS = ['src', 'public', 'scripts', '.github'];

let activeHydrationPromise = null;

function countFilesInDir(dirPath) {
  if (!fs.existsSync(dirPath)) return 0;
  let total = 0;
  const stack = [dirPath];
  while (stack.length > 0) {
    const current = stack.pop();
    const entries = fs.readdirSync(current, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        stack.push(path.join(current, entry.name));
      } else if (entry.isFile()) {
        total++;
      }
    }
  }
  return total;
}

export function cleanShadowArtifacts(rootDir = process.cwd()) {
  const removed = [];
  for (const name of SHADOW_ROOT_ENTRIES) {
    const target = path.join(rootDir, name);
    if (fs.existsSync(target)) {
      fs.rmSync(target, { recursive: true, force: true });
      removed.push(name);
    }
  }

  // Case-sensitive shadow guard: remove exact-case lowercase 'public/assets'
  // (e.g., stray AI Studio paste attachments) without ever touching uppercase
  // 'public/Assets' on case-insensitive macOS/Windows filesystems.
  const publicDir = path.join(rootDir, 'public');
  if (fs.existsSync(publicDir)) {
    try {
      const publicEntries = fs.readdirSync(publicDir, { withFileTypes: true });
      for (const entry of publicEntries) {
        if (entry.name === 'assets') {
          fs.rmSync(path.join(publicDir, 'assets'), { recursive: true, force: true });
          removed.push('public/assets');
        }
      }
    } catch {
      // Ignore unreadable public directory errors during guard sweep
    }
  }

  // Sweep stray .DS_Store and AppleDouble (._*) shadow files outside node_modules / .git
  const stack = [rootDir];
  while (stack.length > 0) {
    const current = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(fullPath);
      } else if (entry.isFile() && (entry.name === '.DS_Store' || entry.name.startsWith('._'))) {
        fs.rmSync(fullPath, { force: true });
        removed.push(path.relative(rootDir, fullPath));
      }
    }
  }

  return removed;
}

export function inspectWorkspaceIntegrity(rootDir = process.cwd()) {
  const missingSentinels = [];
  for (const relPath of CRITICAL_SENTINEL_FILES) {
    const fullPath = path.join(rootDir, relPath);
    if (!fs.existsSync(fullPath)) {
      missingSentinels.push(relPath);
      continue;
    }
    const stat = fs.statSync(fullPath);
    if (!stat.isFile() || stat.size === 0) {
      missingSentinels.push(`${relPath} (empty)`);
    }
  }

  const srcFileCount = countFilesInDir(path.join(rootDir, 'src'));
  const truncated = missingSentinels.length > 0 || srcFileCount < MIN_EXPECTED_SRC_FILES;

  return {
    intact: !truncated,
    srcFileCount,
    minExpectedSrcFiles: MIN_EXPECTED_SRC_FILES,
    missingSentinels,
  };
}

function restoreMissingFromSource(srcDir, dstDir) {
  let restoredCount = 0;
  const stack = [{ src: srcDir, dst: dstDir }];

  while (stack.length > 0) {
    const { src, dst } = stack.pop();
    if (!fs.existsSync(dst)) {
      fs.mkdirSync(dst, { recursive: true });
    }
    const entries = fs.readdirSync(src, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue;
      const srcPath = path.join(src, entry.name);
      const dstPath = path.join(dst, entry.name);

      if (entry.isDirectory()) {
        stack.push({ src: srcPath, dst: dstPath });
      } else if (entry.isFile()) {
        let shouldWrite = !fs.existsSync(dstPath);
        if (!shouldWrite) {
          const dstStat = fs.statSync(dstPath);
          const srcStat = fs.statSync(srcPath);
          if (dstStat.size === 0 && srcStat.size > 0) {
            shouldWrite = true;
          }
        }
        if (shouldWrite) {
          fs.mkdirSync(path.dirname(dstPath), { recursive: true });
          fs.copyFileSync(srcPath, dstPath);
          restoredCount++;
        }
      }
    }
  }

  return restoredCount;
}

export async function ensureWorkspaceHydrated(rootDir = process.cwd()) {
  if (activeHydrationPromise) {
    return activeHydrationPromise;
  }

  activeHydrationPromise = (async () => {
    const removedShadows = cleanShadowArtifacts(rootDir);
    if (removedShadows.length > 0) {
      console.log(`[Workspace Guard] Cleared shadow entries: ${removedShadows.join(', ')}`);
    }

    const initialCheck = inspectWorkspaceIntegrity(rootDir);
    if (initialCheck.intact) {
      return {
        status: 'intact',
        restoredFiles: 0,
        removedShadows,
        ...initialCheck,
      };
    }

    console.warn(
      `[Workspace Guard] Container truncation detected (src files: ${initialCheck.srcFileCount}/${MIN_EXPECTED_SRC_FILES}, missing sentinels: ${initialCheck.missingSentinels.slice(0, 5).join(', ')}). Hydrating missing files from ${REPO_URL} (${REPO_BRANCH})...`
    );

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'poodle_hydrate_'));
    let restoredFiles = 0;

    try {
      await execFileAsync(
        'git',
        ['clone', '--depth', '1', '--branch', REPO_BRANCH, '--single-branch', REPO_URL, tempDir],
        { timeout: 60000 }
      );

      for (const dirName of HYDRATE_DIRS) {
        const srcSub = path.join(tempDir, dirName);
        const dstSub = path.join(rootDir, dirName);
        if (fs.existsSync(srcSub)) {
          restoredFiles += restoreMissingFromSource(srcSub, dstSub);
        }
      }

      for (const entry of fs.readdirSync(tempDir, { withFileTypes: true })) {
        if (!entry.isFile()) continue;
        const dstPath = path.join(rootDir, entry.name);
        const srcPath = path.join(tempDir, entry.name);
        if (!fs.existsSync(dstPath) || (fs.statSync(dstPath).size === 0 && fs.statSync(srcPath).size > 0)) {
          fs.copyFileSync(srcPath, dstPath);
          restoredFiles++;
        }
      }

      cleanShadowArtifacts(rootDir);
      const postCheck = inspectWorkspaceIntegrity(rootDir);
      if (!postCheck.intact) {
        throw new Error(
          `Post-hydration verification failed: srcFiles=${postCheck.srcFileCount}, missing=[${postCheck.missingSentinels.join(', ')}]`
        );
      }

      console.log(
        `[Workspace Guard] Hydration complete: restored ${restoredFiles} missing files (src now has ${postCheck.srcFileCount} files).`
      );

      return {
        status: 'hydrated',
        restoredFiles,
        removedShadows,
        ...postCheck,
      };
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  })();

  try {
    return await activeHydrationPromise;
  } finally {
    activeHydrationPromise = null;
  }
}

const isCliEntry =
  typeof process.argv[1] === 'string' &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isCliEntry) {
  ensureWorkspaceHydrated()
    .then((result) => {
      if (result.status === 'intact') {
        console.log(`✅ Workspace integrity verified (${result.srcFileCount} files in src/).`);
      } else {
        console.log(`✅ Workspace self-healed (${result.restoredFiles} files restored; ${result.srcFileCount} files in src/).`);
      }
    })
    .catch((err) => {
      console.error('❌ Workspace integrity hydration failed:', err);
      process.exit(1);
    });
}
