/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Safety/SafetyPolyglotBridge.ts
 * Polyglot kernel bridge for Gemini/Safety lexical FNV-1a token hashing & threshold checks.
 */
import { ComputeResult } from '../Computer_Science/Types';
import { ArenaBumpAllocator, LazySequence, NdVectorFloat64, RustSafeMath } from '../Computer_Science';

/** Valid WASM module exporting `op(hashAcc: i32, charCode: i32) -> i32` = (hashAcc * 33) ^ charCode */
export const SAFETY_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x06, 0x01, 0x02, 0x6f, 0x70, 0x00, 0x00,
  0x0a, 0x0c, 0x01, 0x0a, 0x00,
  0x20, 0x00, 0x41, 0x21, 0x6c, 0x20, 0x01, 0x73, 0x0b,
]);

export class SafetyNativeKernel {
  private static wasmOp: ((a: number, b: number) => number) | null = null;

  public static async warmWasm(): Promise<boolean> {
    if (this.wasmOp) return true;
    if (typeof WebAssembly === 'undefined') return false;
    try {
      const { instance } = await WebAssembly.instantiate(SAFETY_WASM_BINARY);
      const fn = instance.exports.op;
      if (typeof fn === 'function') {
        this.wasmOp = fn as (a: number, b: number) => number;
        return true;
      }
    } catch { return false; }
    return false;
  }

  public static hashTokenWasm(token: string): number {
    let h = 5381;
    const step = this.wasmOp || ((a: number, b: number) => ((a * 33) | 0) ^ b);
    for (let i = 0; i < token.length; i++) {
      h = step(h, token.charCodeAt(i));
    }
    return h >>> 0;
  }

  public static checkPromptLengthRust(len: number, maxLen = 12000): ComputeResult<number> {
    if (len > maxLen) {
      return { ok: false, error: `Prompt exceeds safe guard (${len} > ${maxLen})`, paradigm: 'RUST' };
    }
    return RustSafeMath.checkedFinite(len, 0, maxLen, 'safety.promptLength');
  }

  public static encodeAsciiWindowC(text: string): Uint8Array | null {
    const sampleLen = Math.min(text.length, 512);
    const alloc = new ArenaBumpAllocator(1024);
    const buf = alloc.allocateUint8(sampleLen);
    if (!buf.ok) return null;
    for (let i = 0; i < sampleLen; i++) buf.value[i] = text.charCodeAt(i) & 0xff;
    return buf.value;
  }

  public static filterWhitelistedTokensCSharp(tokens: Iterable<string>, allowSet: ReadonlySet<string>): string[] {
    return LazySequence.from(tokens).where((t) => allowSet.has(t)).take(32).toArray();
  }

  public static scoreSafetyConfidencePython(matchedSafeTerms: number, flaggedTerms: number): number {
    const vec = new NdVectorFloat64([matchedSafeTerms, -flaggedTerms]);
    return Number((vec.data[0] >= Math.abs(vec.data[1]) ? 1 : 0).toFixed(2));
  }
}
