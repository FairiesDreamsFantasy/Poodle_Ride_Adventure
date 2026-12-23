;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (func $yellow_undertone_weight (export "yellow_undertone_weight") (result f64)
    (f64.const 0.1000)
  )

  (func $petting_gain (export "petting_gain") (result f64)
    (f64.const 1.040)
  )

  (func $warm_bark_hz (export "warm_bark_hz") (result f64)
    (f64.const 590.0)
  )

  (func $head_y_locked (export "head_y_locked") (param $poodle_y f64) (param $rider_y f64) (result f64)
    (drop (local.get $rider_y))
    (local.get $poodle_y)
  )

  (func $blend_linear_channel (export "blend_linear_channel") (param $peach f64) (param $yellow f64) (result f64)
    (f64.add
      (f64.mul (f64.const 0.90) (local.get $peach))
      (f64.mul (f64.const 0.10) (local.get $yellow))
    )
  )
)
