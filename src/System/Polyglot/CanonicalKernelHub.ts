/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Polyglot/CanonicalKernelHub.ts
 *
 * Single Source of Truth for Poodle Ride Adventure's 4 canonical WebAssembly
 * micro-kernels compiled and validated by `scripts/compile_polyglot_assets.mjs`.
 *
 * Replaces 820 redundant per-folder boilerplate `PolyglotBridge.ts` copies with:
 * - One byte-verified canonical registry aligned with `public/Assets/`
 * - Deduplicated single-flight WebAssembly instantiation (`Map<id, Promise>`)
 * - Overflow-checked 32-bit integer JS fallbacks matching exact WASM semantics
 */

export type CanonicalKernelId =
  | 'pra_60fps_pacer'
  | 'pra_vector_physics'
  | 'pra_audio_gain'
  | 'pra_kernel_dispatch';

export type WasmBinaryOp = (a: number, b: number) => number;

export interface CanonicalKernelSpec {
  readonly id: CanonicalKernelId;
  readonly assetPath: string;
  readonly watSourcePath: string;
  readonly description: string;
  readonly wasmBinary: Uint8Array;
  readonly fallbackOp: WasmBinaryOp;
}

export interface KernelHealthSnapshot {
  readonly id: CanonicalKernelId;
  readonly byteLength: number;
  readonly wasmValidated: boolean;
  readonly instantiated: boolean;
}

/**
 * Exact byte-for-byte canonical modules mirrored from
 * `scripts/compile_polyglot_assets.mjs` (verified by SHA-256 in
 * `scripts/verify_polyglot_sustainability.mjs`).
 */
export const CANONICAL_KERNELS: Readonly<Record<CanonicalKernelId, CanonicalKernelSpec>> = {
  pra_60fps_pacer: {
    id: 'pra_60fps_pacer',
    assetPath: './Assets/WebAssembly/pra_60fps_pacer.wasm',
    watSourcePath: 'public/Assets/WebAssembly/pra_60fps_pacer.wat',
    description: 'op(deltaMs, budgetMs) -> trunc((deltaMs * 1000) / budgetMs)',
    wasmBinary: new Uint8Array([
      0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
      0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
      0x03, 0x02, 0x01, 0x00,
      0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
      0x0a, 0x0d, 0x01, 0x0b, 0x00,
      0x20, 0x00, 0x41, 0xe8, 0x07, 0x6c, 0x20, 0x01, 0x6d, 0x0b,
    ]),
    fallbackOp: (deltaMs, budgetMs) => {
      const a = Math.trunc(deltaMs) | 0;
      const b = Math.trunc(budgetMs) | 0;
      if (b === 0) return 0;
      return Math.trunc(Math.imul(a, 1000) / b) | 0;
    },
  },
  pra_vector_physics: {
    id: 'pra_vector_physics',
    assetPath: './Assets/WebAssembly/pra_vector_physics.wasm',
    watSourcePath: 'public/Assets/WebAssembly/pra_vector_physics.wat',
    description: 'op(a, b) -> i32.mul(a, b)',
    wasmBinary: new Uint8Array([
      0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
      0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
      0x03, 0x02, 0x01, 0x00,
      0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
      0x0a, 0x09, 0x01, 0x07, 0x00,
      0x20, 0x00, 0x20, 0x01, 0x6c, 0x0b,
    ]),
    fallbackOp: (a, b) => Math.imul(Math.trunc(a) | 0, Math.trunc(b) | 0),
  },
  pra_audio_gain: {
    id: 'pra_audio_gain',
    assetPath: './Assets/WebAssembly/pra_audio_gain.wasm',
    watSourcePath: 'public/Assets/WebAssembly/pra_audio_gain.wat',
    description: 'op(sampleQ10, gainQ10) -> trunc((sampleQ10 * gainQ10) / 1024)',
    wasmBinary: new Uint8Array([
      0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
      0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
      0x03, 0x02, 0x01, 0x00,
      0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
      0x0a, 0x0d, 0x01, 0x0b, 0x00,
      0x20, 0x00, 0x20, 0x01, 0x6c, 0x41, 0x80, 0x08, 0x6d, 0x0b,
    ]),
    fallbackOp: (sampleQ10, gainQ10) => {
      const prod = Math.imul(Math.trunc(sampleQ10) | 0, Math.trunc(gainQ10) | 0);
      return Math.trunc(prod / 1024) | 0;
    },
  },
  pra_kernel_dispatch: {
    id: 'pra_kernel_dispatch',
    assetPath: './Assets/Assembly/pra_kernel_dispatch.wasm',
    watSourcePath: 'public/Assets/Assembly/pra_kernel_dispatch.wat',
    description: 'op(a, b) -> i32.add(i32.mul(a, 60), b)',
    wasmBinary: new Uint8Array([
      0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
      0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
      0x03, 0x02, 0x01, 0x00,
      0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
      0x0a, 0x0c, 0x01, 0x0a, 0x00,
      0x20, 0x00, 0x41, 0x3c, 0x6c, 0x20, 0x01, 0x6a, 0x0b,
    ]),
    fallbackOp: (a, b) => (Math.imul(Math.trunc(a) | 0, 60) + (Math.trunc(b) | 0)) | 0,
  },
};

export const TARGET_FPS = 60;
export const FRAME_BUDGET_MS = 1000 / TARGET_FPS;

const instantiatedOps = new Map<CanonicalKernelId, WasmBinaryOp>();
const inflightInstantiations = new Map<CanonicalKernelId, Promise<boolean>>();

export interface KernelExecutionCounter {
  wasmCalls: number;
  fallbackCalls: number;
}

const executionCounters: Record<CanonicalKernelId, KernelExecutionCounter> = {
  pra_60fps_pacer: { wasmCalls: 0, fallbackCalls: 0 },
  pra_vector_physics: { wasmCalls: 0, fallbackCalls: 0 },
  pra_audio_gain: { wasmCalls: 0, fallbackCalls: 0 },
  pra_kernel_dispatch: { wasmCalls: 0, fallbackCalls: 0 },
};

/**
 * Single-flight WebAssembly instantiation guard.
 * Ensures each canonical kernel is compiled at most once across the entire session.
 */
export function warmCanonicalKernel(id: CanonicalKernelId): Promise<boolean> {
  if (instantiatedOps.has(id)) {
    return Promise.resolve(true);
  }
  const existingPromise = inflightInstantiations.get(id);
  if (existingPromise) {
    return existingPromise;
  }
  if (typeof WebAssembly === 'undefined') {
    return Promise.resolve(false);
  }

  const spec = CANONICAL_KERNELS[id];
  const promise = (async () => {
    try {
      const { instance } = await WebAssembly.instantiate(spec.wasmBinary);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        instantiatedOps.set(id, fn as WasmBinaryOp);
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      inflightInstantiations.delete(id);
    }
  })();

  inflightInstantiations.set(id, promise);
  return promise;
}

export async function warmAllCanonicalKernels(): Promise<Record<CanonicalKernelId, boolean>> {
  const ids = Object.keys(CANONICAL_KERNELS) as CanonicalKernelId[];
  const results = await Promise.all(ids.map(async (id) => [id, await warmCanonicalKernel(id)] as const));
  return Object.fromEntries(results) as Record<CanonicalKernelId, boolean>;
}

export function isKernelInstantiated(id: CanonicalKernelId): boolean {
  return instantiatedOps.has(id);
}

/**
 * Executes a canonical kernel with exact i32 input sanitization and finite-value protection.
 * Uses the compiled WASM export when warmed, or its bit-matched JS fallback otherwise.
 */
export function executeCanonicalKernel(id: CanonicalKernelId, a: number, b: number): number {
  const ia = Number.isFinite(a) ? (Math.trunc(a) | 0) : 0;
  const ib = Number.isFinite(b) ? (Math.trunc(b) | 0) : 0;
  const op = instantiatedOps.get(id);
  if (op) {
    executionCounters[id].wasmCalls++;
    if (id === 'pra_60fps_pacer' && ib === 0) {
      return 0;
    }
    return op(ia, ib);
  }
  executionCounters[id].fallbackCalls++;
  return CANONICAL_KERNELS[id].fallbackOp(ia, ib);
}

/**
 * Computes frame-load permille (1000 == 1.000x target frame budget) via `pra_60fps_pacer` WASM.
 */
export function computeWasmFrameLoadPermille(deltaMs: number, budgetMs: number = FRAME_BUDGET_MS): number {
  const safeDelta = Number.isFinite(deltaMs) ? Math.min(Math.max(deltaMs, 0.5), 200.0) : FRAME_BUDGET_MS;
  const safeBudget = Number.isFinite(budgetMs) && budgetMs > 0 ? budgetMs : FRAME_BUDGET_MS;
  const dtMicros = Math.round(safeDelta * 1000);
  const budgetMicros = Math.max(1000, Math.round(safeBudget * 1000));
  return executeCanonicalKernel('pra_60fps_pacer', dtMicros, budgetMicros);
}

/**
 * Computes fixed-point 32-bit scaled vector product via `pra_vector_physics` WASM.
 */
export function computeWasmScaledVectorProduct(aFixed: number, bFixed: number): number {
  return executeCanonicalKernel('pra_vector_physics', aFixed, bFixed);
}

/**
 * Computes Q10 fixed-point audio gain calibration via `pra_audio_gain` WASM.
 */
export function computeWasmAudioGain(level: number, gain: number): number {
  const clampedLevel = Number.isFinite(level) ? Math.min(Math.max(level, -4.0), 4.0) : 0;
  const clampedGain = Number.isFinite(gain) ? Math.min(Math.max(gain, 0.0), 4.0) : 0;
  const sampleQ10 = Math.round(clampedLevel * 1024);
  const gainQ10 = Math.round(clampedGain * 1024);
  return executeCanonicalKernel('pra_audio_gain', sampleQ10, gainQ10) / 1024;
}

/**
 * Computes canonical 60Hz frame dispatch slot (`secondIndex * 60 + frameInSecond`) via `pra_kernel_dispatch` WASM.
 */
export function computeWasmFrameDispatchSlot(secondIndex: number, frameInSecond: number): number {
  return executeCanonicalKernel('pra_kernel_dispatch', secondIndex, frameInSecond);
}

/**
 * Normalizes a raw frame delta in milliseconds to a clamped 60 FPS ratio.
 */
export function normalize60FpsDelta(rawDeltaMs: number): number {
  if (!Number.isFinite(rawDeltaMs)) return 1.0;
  const clamped = Math.min(Math.max(rawDeltaMs, 1.0), 50.0);
  return clamped / FRAME_BUDGET_MS;
}

export function getKernelExecutionStats(): Record<CanonicalKernelId, KernelExecutionCounter> {
  return {
    pra_60fps_pacer: { ...executionCounters.pra_60fps_pacer },
    pra_vector_physics: { ...executionCounters.pra_vector_physics },
    pra_audio_gain: { ...executionCounters.pra_audio_gain },
    pra_kernel_dispatch: { ...executionCounters.pra_kernel_dispatch },
  };
}

export function getKernelHealthSnapshot(): KernelHealthSnapshot[] {
  const canValidate = typeof WebAssembly !== 'undefined' && typeof WebAssembly.validate === 'function';
  return (Object.keys(CANONICAL_KERNELS) as CanonicalKernelId[]).map((id) => {
    const spec = CANONICAL_KERNELS[id];
    return {
      id,
      byteLength: spec.wasmBinary.byteLength,
      wasmValidated: canValidate ? WebAssembly.validate(spec.wasmBinary) : false,
      instantiated: instantiatedOps.has(id),
    };
  });
}
