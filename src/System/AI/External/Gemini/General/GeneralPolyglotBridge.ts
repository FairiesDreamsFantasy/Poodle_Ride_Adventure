/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/General/GeneralPolyglotBridge.ts
 * Polyglot kernel bridge for Gemini/General key entropy, backoff & prompt token budgeting.
 */
import { ComputeResult } from '../Computer_Science/Types';
import { ArenaBumpAllocator, LazySequence, NdVectorFloat64, RustSafeMath } from '../Computer_Science';

/** Valid WASM module exporting `op(acc: i32, byte: i32) -> i32` = (acc * 33) ^ byte */
export const GENERAL_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x0c, 0x01, 0x0a, 0x00,
  0x20, 0x00, 0x41, 0x21, 0x6c, 0x20, 0x01, 0x73, 0x0b,
]);

export class GeneralNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(GENERAL_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static fingerprintKeyWasm(apiKey: string): number {
    let h = 216613626;
    const step = this.wasmOp || ((a: number, b: number) => ((a * 33) | 0) ^ b);
    for (let i = 0; i < Math.min(apiKey.length, 64); i++) {
      h = step(h, apiKey.charCodeAt(i));
    }
    return h >>> 0;
  }

  public static estimateRetryDelayMsRust(attempt: number): ComputeResult<number> {
    const safeAttempt = RustSafeMath.checkedFinite(attempt, 0, 8, 'general.retryAttempt');
    if (!safeAttempt.ok) return safeAttempt;
    return { ok: true, value: Math.min(16000, 250 * Math.pow(2, Math.trunc(safeAttempt.value))), paradigm: 'RUST' };
  }

  public static stagePromptBytesC(prompt: string): Uint8Array | null {
    const len = Math.min(prompt.length, 2048);
    const alloc = new ArenaBumpAllocator(2048);
    const buf = alloc.allocateUint8(len);
    if (!buf.ok) return null;
    for (let i = 0; i < len; i++) buf.value[i] = prompt.charCodeAt(i) & 0xff;
    return buf.value;
  }

  public static sanitizeHeadersCSharp(entries: Iterable<[string, string]>): [string, string][] {
    return LazySequence.from(entries).where(([k, v]) => Boolean(k && v)).take(12).toArray();
  }

  public static estimateTokenDensityPython(charCount: number, wordCount: number): number {
    const vec = new NdVectorFloat64([charCount / 4.0, wordCount * 1.3]);
    return Number((vec.l2Norm() / Math.SQRT2).toFixed(2));
  }
}
