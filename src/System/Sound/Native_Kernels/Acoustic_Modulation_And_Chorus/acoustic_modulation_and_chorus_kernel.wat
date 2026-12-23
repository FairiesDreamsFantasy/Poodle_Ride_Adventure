;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Acoustic Modulation & Chorus Kernel (WebAssembly Text)
;; First-order allpass stage tick, bilinear warp coefficient, and linear fractional tap.

(module
  (memory (export "memory") 2)

  ;; First-order allpass tick at linear memory slot $ptr: [a, x1, y1] (24 bytes)
  (func $allpass_1p_tick (export "allpass_1p_tick")
    (param $ptr i32) (param $x f64) (result f64)
    (local $a f64) (local $x1 f64) (local $y1 f64) (local $y f64)
    (local.set $a (f64.load offset=0 (local.get $ptr)))
    (local.set $x1 (f64.load offset=8 (local.get $ptr)))
    (local.set $y1 (f64.load offset=16 (local.get $ptr)))
    (local.set $y
      (f64.sub
        (f64.add (f64.mul (local.get $a) (local.get $x)) (local.get $x1))
        (f64.mul (local.get $a) (local.get $y1))
      )
    )
    (if (f64.lt (f64.abs (local.get $y)) (f64.const 1.0e-24))
      (then (local.set $y (f64.const 0.0)))
    )
    (f64.store offset=8 (local.get $ptr) (local.get $x))
    (f64.store offset=16 (local.get $ptr) (local.get $y))
    (local.get $y)
  )

  ;; First-order allpass coefficient from pre-warped tangent t: a = (1 - t) / (1 + t)
  (func $allpass_coeff_from_tan (export "allpass_coeff_from_tan") (param $t f64) (result f64)
    (local $a f64)
    (local.set $a (f64.div (f64.sub (f64.const 1.0) (local.get $t)) (f64.add (f64.const 1.0) (local.get $t))))
    (if (f64.gt (local.get $a) (f64.const 0.995)) (then (return (f64.const 0.995))))
    (if (f64.lt (local.get $a) (f64.const -0.995)) (then (return (f64.const -0.995))))
    (local.get $a)
  )

  ;; Single-sideband quadrature frequency-shift combiner: I*cos - Q*sin
  (func $ssb_combine (export "ssb_combine")
    (param $i_sig f64) (param $q_sig f64) (param $cos_p f64) (param $sin_p f64) (result f64)
    (f64.sub (f64.mul (local.get $i_sig) (local.get $cos_p)) (f64.mul (local.get $q_sig) (local.get $sin_p)))
  )
)
