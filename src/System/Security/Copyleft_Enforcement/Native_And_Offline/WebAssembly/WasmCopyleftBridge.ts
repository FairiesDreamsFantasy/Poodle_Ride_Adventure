/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Native_And_Offline/WebAssembly/WasmCopyleftBridge.ts
 *
 * Genuine WebAssembly 1.0 Binary Builder & Synchronous Execution Bridge
 * corresponding 1:1 to `copyleft_fnv1a.wat`.
 * Executes deterministic FNV-1a media fingerprinting and vector compliance checks
 * inside a sandboxed WASM linear-memory VM with zero external dependencies.
 */

interface WasmCopyleftExports {
  readonly memory: WebAssembly.Memory;
  readonly fnv1a32: (ptr: number, len: number) => number;
  readonly evaluate_vector_compliance: (vectorMask: number, isHomebrew: number) => number;
}

function encodeUleb128(value: number): number[] {
  const out: number[] = [];
  let v = value >>> 0;
  do {
    let byte = v & 0x7f;
    v >>>= 7;
    if (v !== 0) byte |= 0x80;
    out.push(byte);
  } while (v !== 0);
  return out;
}

function encodeSleb128(value: number): number[] {
  const out: number[] = [];
  let v = value | 0;
  let more = true;
  while (more) {
    let byte = v & 0x7f;
    v >>= 7;
    const signBit = (byte & 0x40) !== 0;
    if ((v === 0 && !signBit) || (v === -1 && signBit)) {
      more = false;
    } else {
      byte |= 0x80;
    }
    out.push(byte);
  }
  return out;
}

function encodeSection(id: number, payload: number[]): number[] {
  return [id, ...encodeUleb128(payload.length), ...payload];
}

function encodeAscii(text: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < text.length; i++) {
    bytes.push(text.charCodeAt(i) & 0x7f);
  }
  return [...encodeUleb128(bytes.length), ...bytes];
}

/**
 * Emits standard WebAssembly 1.0 binary bytecode matching `copyleft_fnv1a.wat`.
 */
export function buildCopyleftWasmBinary(): Uint8Array {
  // Type section (1): func (i32, i32) -> i32
  const typeSection = encodeSection(1, [
    0x01, // count = 1
    0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
  ]);

  // Function section (3): 2 functions, both type index 0
  const functionSection = encodeSection(3, [0x02, 0x00, 0x00]);

  // Memory section (5): 1 memory, min=1 page
  const memorySection = encodeSection(5, [0x01, 0x00, 0x01]);

  // Export section (7): memory(0), fnv1a32(func 0), evaluate_vector_compliance(func 1)
  const exportSection = encodeSection(7, [
    0x03,
    ...encodeAscii('memory'), 0x02, 0x00,
    ...encodeAscii('fnv1a32'), 0x00, 0x00,
    ...encodeAscii('evaluate_vector_compliance'), 0x00, 0x01,
  ]);

  // Code body 0: fnv1a32(ptr: local 0, len: local 1) -> hash
  // locals: 1 group of 2 i32 locals (local 2 = i, local 3 = hash)
  const fnvBody = [
    0x01, 0x02, 0x7f, // local declarations: 2 x i32
    0x41, ...encodeSleb128(0x811c9dc5 | 0), // i32.const 0x811c9dc5
    0x21, 0x03, // local.set 3 (hash)
    0x41, 0x00, // i32.const 0
    0x21, 0x02, // local.set 2 (i)
    0x02, 0x40, // block (void)
      0x03, 0x40, // loop (void)
        0x20, 0x02, // local.get 2 (i)
        0x20, 0x01, // local.get 1 (len)
        0x4f,       // i32.ge_u
        0x0d, 0x01, // br_if 1 (break block)
        0x20, 0x03, // local.get 3 (hash)
        0x20, 0x00, // local.get 0 (ptr)
        0x20, 0x02, // local.get 2 (i)
        0x6a,       // i32.add
        0x2d, 0x00, 0x00, // i32.load8_u align=0 offset=0
        0x73,       // i32.xor
        0x41, ...encodeSleb128(0x01000193), // i32.const 0x01000193
        0x6c,       // i32.mul
        0x21, 0x03, // local.set 3 (hash)
        0x20, 0x02, // local.get 2
        0x41, 0x01, // i32.const 1
        0x6a,       // i32.add
        0x21, 0x02, // local.set 2
        0x0c, 0x00, // br 0 (continue loop)
      0x0b, // end loop
    0x0b, // end block
    0x20, 0x03, // local.get 3
    0x0b, // end func
  ];

  // Code body 1: evaluate_vector_compliance(vector_mask: local 0, is_homebrew: local 1) -> i32
  const evalBody = [
    0x00, // 0 extra locals
    0x20, 0x01, // local.get 1 (is_homebrew)
    0x41, 0x00, // i32.const 0
    0x47,       // i32.ne
    0x04, 0x7f, // if (result i32)
      0x41, 0x01, // i32.const 1
    0x05,       // else
      0x20, 0x00, // local.get 0 (vector_mask)
      0x45,       // i32.eqz
    0x0b,       // end if
    0x0b,       // end func
  ];

  const codeSection = encodeSection(10, [
    0x02,
    ...encodeUleb128(fnvBody.length), ...fnvBody,
    ...encodeUleb128(evalBody.length), ...evalBody,
  ]);

  return new Uint8Array([
    0x00, 0x61, 0x73, 0x6d, // \0asm magic
    0x01, 0x00, 0x00, 0x00, // version 1
    ...typeSection,
    ...functionSection,
    ...memorySection,
    ...exportSection,
    ...codeSection,
  ]);
}

let cachedExports: WasmCopyleftExports | null | undefined;

function getWasmExports(): WasmCopyleftExports | null {
  if (cachedExports !== undefined) return cachedExports;
  if (typeof WebAssembly === 'undefined') {
    cachedExports = null;
    return null;
  }
  try {
    const wasmBytes = buildCopyleftWasmBinary();
    const mod = new WebAssembly.Module(wasmBytes as BufferSource);
    const instance = new WebAssembly.Instance(mod);
    cachedExports = instance.exports as unknown as WasmCopyleftExports;
    return cachedExports;
  } catch {
    cachedExports = null;
    return null;
  }
}

export function isWasmCopyleftEngineActive(): boolean {
  return getWasmExports() !== null;
}

/**
 * Computes unsigned 32-bit FNV-1a digest using compiled WebAssembly instructions.
 */
export function computeFnv1aViaWasm(canonical: string): number {
  const exports = getWasmExports();
  const encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
  const bytes = encoder
    ? encoder.encode(canonical)
    : Uint8Array.from(canonical.split('').map((ch) => ch.charCodeAt(0) & 0xff));

  if (exports && bytes.length <= exports.memory.buffer.byteLength) {
    const memView = new Uint8Array(exports.memory.buffer);
    memView.set(bytes, 0);
    return exports.fnv1a32(0, bytes.length) >>> 0;
  }

  // Fallback for ultra-minimal JS runtimes without WebAssembly
  let hash = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Evaluates compliance bitmask via compiled WebAssembly bytecode.
 */
export function evaluateComplianceViaWasm(
  vectorBitmask: number,
  isAuthorizedHomebrew: boolean
): boolean {
  const exports = getWasmExports();
  if (exports) {
    return exports.evaluate_vector_compliance(vectorBitmask | 0, isAuthorizedHomebrew ? 1 : 0) === 1;
  }
  return isAuthorizedHomebrew || vectorBitmask === 0;
}
