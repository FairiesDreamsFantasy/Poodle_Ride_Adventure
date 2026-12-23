;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Core Decision Tree & Utility Engine AI (WebAssembly Text)
;; Exports bounded response curves, Dave Mark compensation, hysteresis scoring,
;; and 4-hypothesis Bayesian normalization in linear memory.

(module
  (memory (export "memory") 1)

  (func $clamp01 (export "pra_ai_util_clamp01") (param $x f64) (result f64)
    (f64.min (f64.const 1.0) (f64.max (f64.const 0.0) (local.get $x)))
  )

  ;; Linear response curve: clamp01(slope * (x - shift_x) + shift_y)
  (func (export "pra_ai_util_linear_curve")
    (param $x f64) (param $slope f64) (param $shift_x f64) (param $shift_y f64) (param $invert i32)
    (result f64)
    (local $y f64)
    (local.set $y
      (call $clamp01
        (f64.add
          (f64.mul (local.get $slope) (f64.sub (call $clamp01 (local.get $x)) (local.get $shift_x)))
          (local.get $shift_y)
        )
      )
    )
    (if (result f64) (local.get $invert)
      (then (f64.sub (f64.const 1.0) (local.get $y)))
      (else (local.get $y))
    )
  )

  ;; Quadratic curve: clamp01(slope * max(0, x - shift_x)^2 + shift_y)
  (func (export "pra_ai_util_quad_curve")
    (param $x f64) (param $slope f64) (param $shift_x f64) (param $shift_y f64) (param $invert i32)
    (result f64)
    (local $b f64)
    (local $y f64)
    (local.set $b (f64.max (f64.const 0.0) (f64.sub (call $clamp01 (local.get $x)) (local.get $shift_x))))
    (local.set $y
      (call $clamp01
        (f64.add
          (f64.mul (local.get $slope) (f64.mul (local.get $b) (local.get $b)))
          (local.get $shift_y)
        )
      )
    )
    (if (result f64) (local.get $invert)
      (then (f64.sub (f64.const 1.0) (local.get $y)))
      (else (local.get $y))
    )
  )

  ;; Rational sigmoid curve: 0.5 + 0.5 * (u / (1 + |u|)), u = k * (x - shift_x)
  (func (export "pra_ai_util_sigmoid_curve")
    (param $x f64) (param $k f64) (param $shift_x f64) (param $invert i32)
    (result f64)
    (local $u f64)
    (local $y f64)
    (local.set $u (f64.mul (local.get $k) (f64.sub (call $clamp01 (local.get $x)) (local.get $shift_x))))
    (local.set $y
      (call $clamp01
        (f64.add
          (f64.const 0.5)
          (f64.mul (f64.const 0.5) (f64.div (local.get $u) (f64.add (f64.const 1.0) (f64.abs (local.get $u)))))
        )
      )
    )
    (if (result f64) (local.get $invert)
      (then (f64.sub (f64.const 1.0) (local.get $y)))
      (else (local.get $y))
    )
  )

  ;; Dave Mark compensation factor for N considerations
  (func (export "pra_ai_util_compensate") (param $raw_product f64) (param $n i32) (result f64)
    (local $s f64)
    (local $mod f64)
    (local $makeup f64)
    (local.set $s (call $clamp01 (local.get $raw_product)))
    (if (i32.le_s (local.get $n) (i32.const 1))
      (then (return (local.get $s)))
    )
    (local.set $mod (f64.sub (f64.const 1.0) (f64.div (f64.const 1.0) (f64.convert_i32_s (local.get $n)))))
    (local.set $makeup (f64.mul (f64.sub (f64.const 1.0) (local.get $s)) (local.get $mod)))
    (call $clamp01 (f64.add (local.get $s) (f64.mul (local.get $makeup) (local.get $s))))
  )

  ;; Bayesian posterior update in linear memory:
  ;; priors at byte offset $p_off (f64[n]), likelihoods at $l_off (f64[n]), written in-place to $p_off
  (func (export "pra_ai_util_bayes_update_mem")
    (param $p_off i32) (param $l_off i32) (param $n i32) (param $eps f64)
    (result i32)
    (local $i i32)
    (local $denom f64)
    (local $p f64)
    (local $l f64)
    (local $u f64)

    (local.set $denom (f64.const 0.0))
    (local.set $i (i32.const 0))
    (block $done1
      (loop $loop1
        (br_if $done1 (i32.ge_s (local.get $i) (local.get $n)))
        (local.set $p (f64.load (i32.add (local.get $p_off) (i32.shl (local.get $i) (i32.const 3)))))
        (local.set $l (f64.max (f64.const 0.0) (f64.load (i32.add (local.get $l_off) (i32.shl (local.get $i) (i32.const 3))))))
        (local.set $u (f64.mul (local.get $p) (f64.add (local.get $l) (local.get $eps))))
        (f64.store (i32.add (local.get $p_off) (i32.shl (local.get $i) (i32.const 3))) (local.get $u))
        (local.set $denom (f64.add (local.get $denom) (local.get $u)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $loop1)
      )
    )

    (if (f64.le (local.get $denom) (f64.const 1e-18))
      (then (return (i32.const -1)))
    )

    (local.set $i (i32.const 0))
    (block $done2
      (loop $loop2
        (br_if $done2 (i32.ge_s (local.get $i) (local.get $n)))
        (local.set $u (f64.load (i32.add (local.get $p_off) (i32.shl (local.get $i) (i32.const 3)))))
        (f64.store (i32.add (local.get $p_off) (i32.shl (local.get $i) (i32.const 3))) (f64.div (local.get $u) (local.get $denom)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $loop2)
      )
    )
    (i32.const 0)
  )
)
