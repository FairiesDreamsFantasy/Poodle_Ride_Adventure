/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { MIN_EXPECTED_SRC_FILES } from './ensure_workspace_integrity.mjs';

const rootDir = process.cwd();
const errors = [];

const BOILERPLATE_NAMES = new Set([
  'PolyglotBridge.ts',
  'PolyglotBridge.cs',
  'polyglot_engine.cpp',
  'polyglot_kernel.c',
  'polyglot_kernel.py',
  'polyglot_kernel.wat',
  'polyglot_runtime.go',
  'polyglot_safe.rs',
]);

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function sha256(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function parseHexByteArray(source, label) {
  const m = source.match(/new Uint8Array\(\[([\s\S]*?)\]\)/);
  if (!m) {
    errors.push(`[WASM] Missing Uint8Array binary definition in ${label}`);
    return null;
  }
  const tokens = m[1]
    .replace(/\/\/[^\n]*/g, '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const bytes = new Uint8Array(tokens.map((t) => Number.parseInt(t, 16)));
  if (!WebAssembly.validate(bytes)) {
    errors.push(`[WASM] Invalid WebAssembly binary bytes in ${label}`);
    return null;
  }
  return bytes;
}

function extractNamedWasmMap(source, regex, label) {
  const out = new Map();
  let match;
  while ((match = regex.exec(source)) !== null) {
    const key = match[1];
    const body = match[2];
    const tokens = body
      .replace(/\/\/[^\n]*/g, '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const bytes = new Uint8Array(tokens.map((t) => Number.parseInt(t, 16)));
    if (!WebAssembly.validate(bytes)) {
      errors.push(`[WASM] Invalid binary for "${key}" in ${label}`);
      continue;
    }
    out.set(key, bytes);
  }
  return out;
}

const srcFiles = walkFiles(path.join(rootDir, 'src'));

// 1. Ensure no unreferenced 8-file boilerplate bundles return inside src/
const boilerplateFound = srcFiles.filter((f) => BOILERPLATE_NAMES.has(path.basename(f)));
if (boilerplateFound.length > 0) {
  errors.push(
    `[BLOAT] Detected ${boilerplateFound.length} redundant boilerplate polyglot files in src/ (e.g., ${path.relative(rootDir, boilerplateFound[0])})`
  );
}

// 2. Ensure src/ stays safely above the self-healing truncation threshold
if (srcFiles.length < MIN_EXPECTED_SRC_FILES) {
  errors.push(
    `[INTEGRITY] src/ file count (${srcFiles.length}) is below MIN_EXPECTED_SRC_FILES (${MIN_EXPECTED_SRC_FILES})`
  );
}

// 3. Cross-check canonical WASM kernels between compile_polyglot_assets.mjs and CanonicalKernelHub.ts
const compilerScriptPath = path.join(rootDir, 'scripts', 'compile_polyglot_assets.mjs');
const hubPath = path.join(rootDir, 'src', 'System', 'Polyglot', 'CanonicalKernelHub.ts');

if (!fs.existsSync(compilerScriptPath) || !fs.existsSync(hubPath)) {
  errors.push('[SYNC] Missing scripts/compile_polyglot_assets.mjs or src/System/Polyglot/CanonicalKernelHub.ts');
} else {
  const compilerSrc = fs.readFileSync(compilerScriptPath, 'utf8');
  const hubSrc = fs.readFileSync(hubPath, 'utf8');

  const compilerKernels = extractNamedWasmMap(
    compilerSrc,
    /'([^']+\.wat)':\s*new Uint8Array\(\[([\s\S]*?)\]\)/g,
    'scripts/compile_polyglot_assets.mjs'
  );
  const hubKernels = extractNamedWasmMap(
    hubSrc,
    /id:\s*'([^']+)'[\s\S]*?wasmBinary:\s*new Uint8Array\(\[([\s\S]*?)\]\)/g,
    'src/System/Polyglot/CanonicalKernelHub.ts'
  );

  if (compilerKernels.size !== 4) {
    errors.push(`[SYNC] Expected 4 canonical kernels in compile_polyglot_assets.mjs, found ${compilerKernels.size}`);
  }
  if (hubKernels.size !== 4) {
    errors.push(`[SYNC] Expected 4 canonical kernels in CanonicalKernelHub.ts, found ${hubKernels.size}`);
  }

  for (const [watRel, bytes] of compilerKernels.entries()) {
    const id = path.basename(watRel, '.wat');
    const watDiskPath = path.join(rootDir, 'public', 'Assets', watRel);
    if (!fs.existsSync(watDiskPath)) {
      errors.push(`[ASSET] Missing canonical WAT source: public/Assets/${watRel}`);
    }
    const hubBytes = hubKernels.get(id);
    if (!hubBytes) {
      errors.push(`[SYNC] Kernel "${id}" missing from CanonicalKernelHub.ts`);
      continue;
    }
    if (sha256(bytes) !== sha256(hubBytes)) {
      errors.push(`[DRIFT] SHA-256 mismatch for "${id}" between compile_polyglot_assets.mjs and CanonicalKernelHub.ts`);
    }
  }
}

// 4. Validate all active named Gemini *PolyglotBridge.ts files
const geminiDir = path.join(rootDir, 'src', 'System', 'AI', 'External', 'Gemini');
const geminiBridges = walkFiles(geminiDir).filter((f) => f.endsWith('PolyglotBridge.ts'));
let validGeminiBridges = 0;
for (const file of geminiBridges) {
  const bytes = parseHexByteArray(fs.readFileSync(file, 'utf8'), path.relative(rootDir, file));
  if (bytes) validGeminiBridges++;
}

if (errors.length > 0) {
  console.error('❌ Polyglot Sustainability Check Failed:');
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(
  `✅ Polyglot sustainability verified: src/=${srcFiles.length} files, boilerplate=0, canonical WASM=4/4 SHA-256 matched, named Gemini bridges=${validGeminiBridges}/${geminiBridges.length} valid.`
);
