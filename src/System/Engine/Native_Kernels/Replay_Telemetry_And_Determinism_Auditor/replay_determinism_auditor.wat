;; SPDX-License-Identifier: GPL-3.0-or-later
;; replay_determinism_auditor.wat — WebAssembly FNV-1a 64-bit step & RLE compression ratio
(module
  (memory (export "memory") 1)

  ;; Mix one 64-bit word into an FNV-1a 64-bit rolling digest
  (func (export "fnv64_mix") (param $h i64) (param $v i64) (result i64)
    (local $i i32)
    (local.set $i (i32.const 0))
    (block $done
      (loop $loop
        (br_if $done (i32.ge_u (local.get $i) (i32.const 8)))
        (local.set $h
          (i64.mul
            (i64.xor (local.get $h)
                     (i64.and (i64.shr_u (local.get $v) (i64.extend_i32_u (i32.mul (local.get $i) (i32.const 8))))
                              (i64.const 255)))
            (i64.const 1099511628211)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $loop)))
    (local.get $h))

  ;; RLE compression ratio = (total_frames * 4) / (run_count * 8)
  (func (export "rle_ratio") (param $frames f64) (param $runs f64) (result f64)
    (if (f64.le (local.get $runs) (f64.const 0.0))
      (then (return (f64.const 1.0))))
    (f64.div (f64.mul (local.get $frames) (f64.const 4.0))
             (f64.mul (local.get $runs) (f64.const 8.0))))
)
