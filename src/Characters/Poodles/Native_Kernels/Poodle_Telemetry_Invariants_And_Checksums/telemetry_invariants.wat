;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (memory (export "mem") 1)

  (func (export "abigay_bark_gain") (result f64) (f64.const 0.5125))
  (func (export "pet_gain_core") (result f64) (f64.const 1.040))
  (func (export "pet_gain_abigail") (result f64) (f64.const 1.050))
  (func (export "gallop_a_ms") (result f64) (f64.const 400.0))
  (func (export "gallop_aa_ms") (result f64) (f64.const 300.0))
  (func (export "anninne_tail_deg") (result f64) (f64.const 45.0))
  (func (export "sky_ramp_ft") (result f64) (f64.const 19.5))

  ;; Castagnoli CRC-32C step over byte range in linear memory
  (func (export "crc32c_range") (param $seed i32) (param $ptr i32) (param $len i32) (result i32)
    (local $crc i32)
    (local $i i32)
    (local $k i32)
    (local $mask i32)
    (local.set $crc (i32.xor (local.get $seed) (i32.const -1)))
    (local.set $i (i32.const 0))
    (block $done
      (loop $byte_loop
        (br_if $done (i32.ge_u (local.get $i) (local.get $len)))
        (local.set $crc
          (i32.xor (local.get $crc)
                   (i32.load8_u (i32.add (local.get $ptr) (local.get $i)))))
        (local.set $k (i32.const 0))
        (block $bit_done
          (loop $bit_loop
            (br_if $bit_done (i32.ge_u (local.get $k) (i32.const 8)))
            (local.set $mask (i32.sub (i32.const 0) (i32.and (local.get $crc) (i32.const 1))))
            (local.set $crc
              (i32.xor (i32.shr_u (local.get $crc) (i32.const 1))
                       (i32.and (i32.const 0x82F63B78) (local.get $mask))))
            (local.set $k (i32.add (local.get $k) (i32.const 1)))
            (br $bit_loop)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $byte_loop)))
    (i32.xor (local.get $crc) (i32.const -1))
  )

  ;; Audit key scalar invariants in WASM and return fault bitmask
  (func (export "audit_invariants")
    (param $bark_gain f64)
    (param $pet_core f64)
    (param $pet_abigail f64)
    (param $gallop_a f64)
    (param $gallop_aa f64)
    (param $tail_deg f64)
    (param $poodle_y f64)
    (param $head_y f64)
    (param $hud_bottom f64)
    (param $canvas_top f64)
    (param $babylon_leak i32)
    (result i32)
    (local $faults i32)
    (local.set $faults (i32.const 0))
    (if (f64.gt (f64.abs (f64.sub (local.get $bark_gain) (f64.const 0.5125))) (f64.const 1e-6))
      (then (local.set $faults (i32.or (local.get $faults) (i32.const 1)))))
    (if (i32.or
          (f64.gt (f64.abs (f64.sub (local.get $pet_core) (f64.const 1.040))) (f64.const 1e-6))
          (f64.gt (f64.abs (f64.sub (local.get $pet_abigail) (f64.const 1.050))) (f64.const 1e-6)))
      (then (local.set $faults (i32.or (local.get $faults) (i32.const 2)))))
    (if (i32.or
          (f64.gt (f64.abs (f64.sub (local.get $gallop_a) (f64.const 400.0))) (f64.const 1e-6))
          (f64.gt (f64.abs (f64.sub (local.get $gallop_aa) (f64.const 300.0))) (f64.const 1e-6)))
      (then (local.set $faults (i32.or (local.get $faults) (i32.const 4)))))
    (if (f64.gt (f64.abs (f64.sub (local.get $tail_deg) (f64.const 45.0))) (f64.const 1e-6))
      (then (local.set $faults (i32.or (local.get $faults) (i32.const 8)))))
    (if (f64.gt (f64.abs (f64.sub (local.get $head_y) (local.get $poodle_y))) (f64.const 1e-9))
      (then (local.set $faults (i32.or (local.get $faults) (i32.const 16)))))
    (if (f64.gt (local.get $hud_bottom) (f64.add (local.get $canvas_top) (f64.const 1e-9)))
      (then (local.set $faults (i32.or (local.get $faults) (i32.const 64)))))
    (if (i32.ne (local.get $babylon_leak) (i32.const 0))
      (then (local.set $faults (i32.or (local.get $faults) (i32.const 128)))))
    (local.get $faults)
  )
)
