;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (func $bark_main_gain (export "bark_main_gain") (result f64)
    (f64.const 0.5125)
  )

  (func $petting_gain (export "petting_gain") (result f64)
    (f64.const 1.040)
  )

  (func $gallop_period_ms (export "gallop_period_ms") (result f64)
    (f64.const 400.0)
  )

  (func $echo_delay_pair_ms (export "echo_delay_primary_ms") (result f64)
    (f64.const 150.0)
  )

  (func $echo_delay_secondary_ms (export "echo_delay_secondary_ms") (result f64)
    (f64.const 300.0)
  )

  ;; Standardized Head Stability invariant: headY stays pinned to poodleY regardless of riderLeanY
  (func $head_y_locked (export "head_y_locked") (param $poodle_y f64) (param $rider_lean_y f64) (result f64)
    (drop (local.get $rider_lean_y))
    (local.get $poodle_y)
  )

  (func $gallop_beat_123 (export "gallop_beat_123") (param $phase_norm f64) (result i32)
    (if (result i32) (f64.ge (local.get $phase_norm) (f64.const 0.6666666666666666))
      (then (i32.const 3))
      (else
        (if (result i32) (f64.ge (local.get $phase_norm) (f64.const 0.3333333333333333))
          (then (i32.const 2))
          (else (i32.const 1))
        )
      )
    )
  )

  (func $dry_nose_fresnel_approx (export "dry_nose_fresnel_approx") (param $ndh f64) (result f64)
    (local $om f64)
    (local $om5 f64)
    (local.set $om (f64.sub (f64.const 1.0) (f64.min (f64.max (local.get $ndh) (f64.const 0.0)) (f64.const 1.0))))
    (local.set $om5 (f64.mul (f64.mul (local.get $om) (local.get $om))
                             (f64.mul (f64.mul (local.get $om) (local.get $om)) (local.get $om))))
    (f64.add (f64.const 0.042) (f64.mul (f64.const 0.958) (local.get $om5)))
  )
)
