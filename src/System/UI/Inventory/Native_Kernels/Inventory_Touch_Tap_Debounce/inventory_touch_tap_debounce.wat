;; SPDX-License-Identifier: GPL-3.0-or-later
;; Pointer hysteresis & 44px touch-safe slot activation in portrait bag view.
(module
  (func (export "pra_ui_inv_tap_const_primary") (result f64)
    (f64.const 90.0)
  )
  (func (export "pra_ui_inv_tap_const_denom") (result f64)
    (f64.const 44.0)
  )
  (func (export "pra_ui_inv_tap_const_bias") (result f64)
    (f64.const 1.0)
  )
  (func (export "pra_ui_inv_tap_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 90.0)
      )
      (f64.max (f64.const 44.0) (f64.const 1.0))
    )
  )
  (func (export "pra_ui_inv_tap_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 1.0))
      (f64.add (f64.add (f64.abs (f64.const 90.0)) (f64.abs (f64.const 1.0))) (f64.const 1.0))
    )
  )
)
