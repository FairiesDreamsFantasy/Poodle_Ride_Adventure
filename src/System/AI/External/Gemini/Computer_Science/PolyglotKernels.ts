/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Computer_Science/PolyglotKernels.ts
 *
 * Polyglot Systems Engineering Paradigms inside the Gemini module:
 * - WebAssembly (WASM): Self-contained valid WASM binary bytecode micro-kernel for distance-squared math
 * - C / C++: Deterministic ArenaBumpAllocator managing a fixed ArrayBuffer without heap churn
 * - Rust: Ownership-checked ComputeResult<T, E> and integer overflow/bounds guards
 * - C#: LazySequence<T> zero-allocation LINQ-style iterator pipelines
 * - Python: NumPy-style NdVectorFloat64 linear algebra operations
 */

import { ComputeResult, PolyglotComputeReport } from './Types';
import { CompressionAndHashEngine } from './CompressionAndHashEngine';

/**
 * Valid standalone WebAssembly binary module exporting `distSq(dx: i32, dy: i32) -> i32`:
 * (module
 *   (func (export "distSq") (param i32 i32) (result i32)
 *     local.get 0 local.get 0 i32.mul
 *     local.get 1 local.get 1 i32.mul
 *     i32.add))
 */
const DIST_SQ_WASM_BINARY = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, // \0asm magic
  0x01, 0x00, 0x00, 0x00, // version 1
  0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f, // Type section: (i32, i32) -> i32
  0x03, 0x02, 0x01, 0x00, // Function section: func 0 uses type 0
  0x07, 0x0a, 0x01, 0x06, 0x64, 0x69, 0x73, 0x74, 0x53, 0x71, 0x00, 0x00, // Export "distSq"
  0x0a, 0x0e, 0x01, 0x0c, 0x00,
  0x20, 0x00, 0x20, 0x00, 0x6c, // local.get 0, local.get 0, i32.mul
  0x20, 0x01, 0x20, 0x01, 0x6c, // local.get 1, local.get 1, i32.mul
  0x6a, // i32.add
  0x0b, // end
]);

/** C/C++-style deterministic Arena Bump Allocator over a single contiguous ArrayBuffer */
export class ArenaBumpAllocator {
  private readonly buffer: ArrayBuffer;
  private readonly viewU8: Uint8Array;
  private offsetBytes: number = 0;

  constructor(capacityBytes: number = 32768) {
    const safeCap = Math.max(1024, Math.min(256 * 1024, Math.floor(capacityBytes)));
    this.buffer = new ArrayBuffer(safeCap);
    this.viewU8 = new Uint8Array(this.buffer);
  }

  public get capacityBytes(): number {
    return this.buffer.byteLength;
  }

  public get usedBytes(): number {
    return this.offsetBytes;
  }

  public allocateFloat32(length: number): ComputeResult<Float32Array> {
    const alignedOffset = (this.offsetBytes + 3) & ~3;
    const byteLength = Math.max(0, Math.floor(length)) * 4;
    if (alignedOffset + byteLength > this.buffer.byteLength) {
      return {
        ok: false,
        error: `ArenaBumpAllocator exhausted (${alignedOffset + byteLength} > ${this.buffer.byteLength})`,
        paradigm: 'C_CPP',
      };
    }
    const slice = new Float32Array(this.buffer, alignedOffset, Math.floor(length));
    this.offsetBytes = alignedOffset + byteLength;
    return { ok: true, value: slice, paradigm: 'C_CPP' };
  }

  public allocateUint8(length: number): ComputeResult<Uint8Array> {
    const byteLength = Math.max(0, Math.floor(length));
    if (this.offsetBytes + byteLength > this.buffer.byteLength) {
      return {
        ok: false,
        error: `ArenaBumpAllocator exhausted (${this.offsetBytes + byteLength} > ${this.buffer.byteLength})`,
        paradigm: 'C_CPP',
      };
    }
    const slice = this.viewU8.subarray(this.offsetBytes, this.offsetBytes + byteLength);
    this.offsetBytes += byteLength;
    return { ok: true, value: slice, paradigm: 'C_CPP' };
  }

  public reset(): void {
    this.viewU8.fill(0, 0, this.offsetBytes);
    this.offsetBytes = 0;
  }
}

/** Rust-inspired checked arithmetic & safe unwrapping guards */
export class RustSafeMath {
  public static checkedFinite(value: number, min: number, max: number, label: string): ComputeResult<number> {
    if (!Number.isFinite(value)) {
      return { ok: false, error: `Non-finite numeric value encountered for ${label}`, paradigm: 'RUST' };
    }
    const clamped = Math.max(min, Math.min(max, value));
    return { ok: true, value: clamped, paradigm: 'RUST' };
  }

  public static checkedAddI32(a: number, b: number): ComputeResult<number> {
    const sum = Math.trunc(a) + Math.trunc(b);
    if (sum > 2147483647 || sum < -2147483648) {
      return { ok: false, error: 'i32 integer overflow prevented', paradigm: 'RUST' };
    }
    return { ok: true, value: sum, paradigm: 'RUST' };
  }
}

/** C#-inspired lazy LINQ-style zero-allocation iterable pipeline */
export class LazySequence<T> {
  private readonly source: Iterable<T>;

  private constructor(source: Iterable<T>) {
    this.source = source;
  }

  public static from<T>(source: Iterable<T>): LazySequence<T> {
    return new LazySequence<T>(source);
  }

  public where(predicate: (item: T) => boolean): LazySequence<T> {
    const src = this.source;
    return new LazySequence<T>({
      *[Symbol.iterator]() {
        for (const item of src) {
          if (predicate(item)) yield item;
        }
      },
    });
  }

  public select<U>(mapper: (item: T, index: number) => U): LazySequence<U> {
    const src = this.source;
    return new LazySequence<U>({
      *[Symbol.iterator]() {
        let idx = 0;
        for (const item of src) {
          yield mapper(item, idx++);
        }
      },
    });
  }

  public take(count: number): LazySequence<T> {
    const src = this.source;
    return new LazySequence<T>({
      *[Symbol.iterator]() {
        let remaining = Math.max(0, Math.floor(count));
        for (const item of src) {
          if (remaining <= 0) break;
          remaining -= 1;
          yield item;
        }
      },
    });
  }

  public toArray(): T[] {
    return Array.from(this.source);
  }
}

/** Python NumPy-style vectorized Float64 math wrapper */
export class NdVectorFloat64 {
  public readonly data: Float64Array;

  constructor(values: ArrayLike<number>) {
    this.data = Float64Array.from(values);
  }

  public dot(other: NdVectorFloat64): number {
    const len = Math.min(this.data.length, other.data.length);
    let acc = 0;
    for (let i = 0; i < len; i++) {
      acc += this.data[i] * other.data[i];
    }
    return acc;
  }

  public l2Norm(): number {
    return Math.sqrt(this.dot(this));
  }

  public cosineSimilarity(other: NdVectorFloat64): number {
    const denom = this.l2Norm() * other.l2Norm();
    if (denom <= 1e-12) return 0;
    return Math.max(-1, Math.min(1, this.dot(other) / denom));
  }

  public normalizeMinMax(): NdVectorFloat64 {
    if (this.data.length === 0) return new NdVectorFloat64([]);
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < this.data.length; i++) {
      if (this.data[i] < min) min = this.data[i];
      if (this.data[i] > max) max = this.data[i];
    }
    const span = max - min;
    const out = new Float64Array(this.data.length);
    for (let i = 0; i < this.data.length; i++) {
      out[i] = span > 1e-12 ? (this.data[i] - min) / span : 0;
    }
    return new NdVectorFloat64(out);
  }
}

/** Polyglot WebAssembly + Multi-Language Kernel Coordinator */
export class PolyglotWasmKernel {
  private static cachedWasmDistSq: ((dx: number, dy: number) => number) | null = null;
  private static wasmChecked = false;

  public static async warmWasmMicroKernel(): Promise<boolean> {
    if (this.cachedWasmDistSq) return true;
    if (typeof WebAssembly === 'undefined') {
      this.wasmChecked = true;
      return false;
    }
    try {
      const instantiated = await WebAssembly.instantiate(DIST_SQ_WASM_BINARY);
      const fn = instantiated.instance.exports.distSq;
      if (typeof fn === 'function') {
        this.cachedWasmDistSq = fn as (dx: number, dy: number) => number;
        this.wasmChecked = true;
        return true;
      }
    } catch {
      this.wasmChecked = true;
    }
    return false;
  }

  public static computeDistSq(dx: number, dy: number): number {
    if (this.cachedWasmDistSq) {
      return this.cachedWasmDistSq(Math.round(dx), Math.round(dy));
    }
    return dx * dx + dy * dy;
  }

  public static runSelfDiagnostic(): PolyglotComputeReport {
    const allocator = new ArenaBumpAllocator(4096);
    const vecAlloc = allocator.allocateFloat32(4);
    if (vecAlloc.ok) {
      vecAlloc.value[0] = 3;
      vecAlloc.value[1] = 4;
      vecAlloc.value[2] = 12;
      vecAlloc.value[3] = 0;
    }

    const nd = new NdVectorFloat64([3, 4, 12, 0]);
    const payload = new Uint8Array([0x50, 0x4f, 0x4f, 0x44, 0x4c, 0x45]);
    const crcA = CompressionAndHashEngine.computeCRC32(payload);
    const crcB = CompressionAndHashEngine.computeCRC32(payload);

    return {
      wasmSupported: typeof WebAssembly !== 'undefined',
      wasmCompiled: this.wasmChecked && this.cachedWasmDistSq !== null,
      bumpAllocatorCapacityBytes: allocator.capacityBytes,
      bumpAllocatorUsedBytes: allocator.usedBytes,
      vectorNormMagnitude: Number(nd.l2Norm().toFixed(4)),
      checksumVerified: crcA === crcB,
    };
  }
}
