;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (func $tail_stance_deg (export "tail_stance_deg") (result f64)
    (f64.const 45.0)
  )

  (func $petting_gain (export "petting_gain") (result f64)
    (f64.const 1.040)
  )

  (func $gallop_period_ms (export "gallop_period_ms") (result f64)
    (f64.const 400.0)
  )

  (func $echo_primary_ms (export "echo_primary_ms") (result f64)
    (f64.const 120.0)
  )

  (func $echo_secondary_ms (export "echo_secondary_ms") (result f64)
    (f64.const 250.0)
  )

  (func $head_y_locked (export "head_y_locked") (param $poodle_y f64) (param $rider_y f64) (result f64)
    (drop (local.get $rider_y))
    (local.get $poodle_y)
  )

  (func $horizontal_diamond_aspect (export "horizontal_diamond_aspect") (param $hw f64) (param $hh f64) (result f64)
    (f64.div (local.get $hw) (f64.max (local.get $hh) (f64.const 1e-6)))
  )
)
