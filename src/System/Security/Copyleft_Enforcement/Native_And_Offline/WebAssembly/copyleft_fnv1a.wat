;; SPDX-License-Identifier: GPL-3.0-or-later
;;
;; copyleft_fnv1a.wat — WebAssembly 1.0 Module for FNV-1a Media Fingerprinting
;; & DRM Vector Compliance Evaluation (Zero PII, 100% Offline & Browser/WASI Safe).

(module
  (memory (export "memory") 1)

  ;; Deterministic 32-bit FNV-1a over linear memory slice [ptr, ptr + len)
  (func (export "fnv1a32") (param $ptr i32) (param $len i32) (result i32)
    (local $i i32)
    (local $hash i32)
    (local.set $hash (i32.const 0x811c9dc5))
    (local.set $i (i32.const 0))
    (block $done
      (loop $next
        (br_if $done (i32.ge_u (local.get $i) (local.get $len)))
        (local.set $hash
          (i32.mul
            (i32.xor
              (local.get $hash)
              (i32.load8_u (i32.add (local.get $ptr) (local.get $i)))
            )
            (i32.const 0x01000193)
          )
        )
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $next)
      )
    )
    (local.get $hash)
  )

  ;; Returns 1 if authorized homebrew != 0 OR active DRM vector bitmask == 0; else 0.
  (func (export "evaluate_vector_compliance") (param $vector_mask i32) (param $is_homebrew i32) (result i32)
    (if (result i32) (i32.ne (local.get $is_homebrew) (i32.const 0))
      (then (i32.const 1))
      (else (i32.eqz (local.get $vector_mask)))
    )
  )
)
