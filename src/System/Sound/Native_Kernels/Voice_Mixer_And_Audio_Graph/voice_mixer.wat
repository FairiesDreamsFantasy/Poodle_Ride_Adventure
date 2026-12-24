;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Deterministic Bus Mixing & Saturation Kernel (WebAssembly Text)

(module
  (memory (export "memory") 1)

  ;; Memory map (all f64 = 8 bytes):
  ;; 0..255     : bus accumL[32]
  ;; 256..511   : bus accumR[32]
  ;; 512..767   : bus faderGain[32]
  ;; 768..1023  : bus panL[32]
  ;; 1024..1279 : bus panR[32]
  ;; 1280..1535 : bus peakL[32]
  ;; 1536..1791 : bus peakR[32]

  (func $sanitize (export "sanitize") (param $x f64) (result f64)
    ;; NaN check (x != x) or abs(x) < 1e-24
    (if (f64.ne (local.get $x) (local.get $x))
      (then (return (f64.const 0.0))))
    (if (f64.lt (f64.abs (local.get $x)) (f64.const 1e-24))
      (then (return (f64.const 0.0))))
    (local.get $x)
  )

  ;; Rational Padé [3/2] approximation to tanh(z) accurate for |z| <= 4, clamped outside
  (func $fast_tanh (export "fast_tanh") (param $z f64) (result f64)
    (local $z2 f64)
    (if (f64.ge (local.get $z) (f64.const 4.5))
      (then (return (f64.const 1.0))))
    (if (f64.le (local.get $z) (f64.const -4.5))
      (then (return (f64.const -1.0))))
    (local.set $z2 (f64.mul (local.get $z) (local.get $z)))
    (f64.div
      (f64.mul (local.get $z) (f64.add (f64.const 27.0) (local.get $z2)))
      (f64.add (f64.const 27.0) (f64.mul (f64.const 9.0) (local.get $z2))))
  )

  (func $soft_clip (export "soft_clip") (param $x f64) (param $drive f64) (result f64)
    (local $clean f64)
    (local $d f64)
    (local $norm f64)
    (local.set $clean (call $sanitize (local.get $x)))
    (local.set $d (f64.max (f64.const 0.25) (f64.min (f64.const 12.0) (local.get $drive))))
    (local.set $norm (call $fast_tanh (local.get $d)))
    (if (f64.lt (f64.abs (local.get $norm)) (f64.const 1e-9))
      (then (return (local.get $clean))))
    (f64.div (call $fast_tanh (f64.mul (local.get $clean) (local.get $d))) (local.get $norm))
  )

  (func $smooth_step (export "smooth_step")
    (param $current f64) (param $target f64) (param $coeff f64) (result f64)
    (local $delta f64)
    (local.set $delta (f64.sub (local.get $target) (local.get $current)))
    (if (f64.lt (f64.abs (local.get $delta)) (f64.const 1e-12))
      (then (return (local.get $target))))
    (call $sanitize (f64.add (local.get $current) (f64.mul (local.get $delta) (local.get $coeff))))
  )

  (func $clear_bus (export "clear_bus") (param $bus_id i32)
    (local $off i32)
    (local.set $off (i32.shl (local.get $bus_id) (i32.const 3)))
    (f64.store (local.get $off) (f64.const 0.0))
    (f64.store (i32.add (local.get $off) (i32.const 256)) (f64.const 0.0))
  )

  (func $inject_bus (export "inject_bus") (param $bus_id i32) (param $l f64) (param $r f64)
    (local $off i32)
    (local.set $off (i32.shl (local.get $bus_id) (i32.const 3)))
    (f64.store (local.get $off)
      (f64.add (f64.load (local.get $off)) (call $sanitize (local.get $l))))
    (f64.store (i32.add (local.get $off) (i32.const 256))
      (f64.add (f64.load (i32.add (local.get $off) (i32.const 256))) (call $sanitize (local.get $r))))
  )

  (func $set_bus_params (export "set_bus_params")
    (param $bus_id i32) (param $gain f64) (param $pan_l f64) (param $pan_r f64)
    (local $off i32)
    (local.set $off (i32.shl (local.get $bus_id) (i32.const 3)))
    (f64.store (i32.add (local.get $off) (i32.const 512)) (call $sanitize (local.get $gain)))
    (f64.store (i32.add (local.get $off) (i32.const 768)) (call $sanitize (local.get $pan_l)))
    (f64.store (i32.add (local.get $off) (i32.const 1024)) (call $sanitize (local.get $pan_r)))
  )

  (func $sum_to_master (export "sum_to_master")
    (param $bus_count i32) (param $drive f64) (result f64)
    (local $i i32)
    (local $off i32)
    (local $sum_l f64)
    (local $sum_r f64)
    (local $g f64)
    (local $bl f64)
    (local $br f64)
    (local.set $i (i32.const 1))
    (local.set $sum_l (f64.load (i32.const 0)))
    (local.set $sum_r (f64.load (i32.const 256)))
    (block $done
      (loop $loop
        (br_if $done (i32.ge_s (local.get $i) (local.get $bus_count)))
        (local.set $off (i32.shl (local.get $i) (i32.const 3)))
        (local.set $g (f64.load (i32.add (local.get $off) (i32.const 512))))
        (local.set $bl
          (f64.mul
            (f64.mul (f64.load (local.get $off)) (local.get $g))
            (f64.mul (f64.load (i32.add (local.get $off) (i32.const 768))) (f64.const 1.4142135623730951))))
        (local.set $br
          (f64.mul
            (f64.mul (f64.load (i32.add (local.get $off) (i32.const 256))) (local.get $g))
            (f64.mul (f64.load (i32.add (local.get $off) (i32.const 1024))) (f64.const 1.4142135623730951))))
        (local.set $sum_l (f64.add (local.get $sum_l) (local.get $bl)))
        (local.set $sum_r (f64.add (local.get $sum_r) (local.get $br)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $loop)
      )
    )
    (local.set $sum_l (call $soft_clip (local.get $sum_l) (local.get $drive)))
    (local.set $sum_r (call $soft_clip (local.get $sum_r) (local.get $drive)))
    (f64.store (i32.const 1280) (local.get $sum_l))
    (f64.store (i32.const 1536) (local.get $sum_r))
    (local.get $sum_l)
  )
)
