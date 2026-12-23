;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (func $petting_gain (export "petting_gain") (result f64)
    (f64.const 1.050)
  )

  (func $gallop_period_ms (export "gallop_period_ms") (result f64)
    (f64.const 300.0)
  )

  (func $slender_head_aspect (export "slender_head_aspect") (result f64)
    (f64.const 0.72)
  )

  (func $echo_primary_ms (export "echo_primary_ms") (result f64)
    (f64.const 150.0)
  )

  (func $echo_secondary_ms (export "echo_secondary_ms") (result f64)
    (f64.const 300.0)
  )

  (func $head_y_locked (export "head_y_locked") (param $poodle_y f64) (param $rider_y f64) (result f64)
    (drop (local.get $rider_y))
    (local.get $poodle_y)
  )
)
