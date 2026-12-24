;; SPDX-License-Identifier: GPL-3.0-or-later
;; Preserves Classic White Poodle authentic Classic_A/AA bark resolution without BOW override.
(module
  (func (export "pra_ui_ani_cw_const_primary") (result f64)
    (f64.const 2.0)
  )
  (func (export "pra_ui_ani_cw_const_denom") (result f64)
    (f64.const 0.5)
  )
  (func (export "pra_ui_ani_cw_const_bias") (result f64)
    (f64.const 1.0)
  )
  (func (export "pra_ui_ani_cw_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 2.0)
      )
      (f64.max (f64.const 0.5) (f64.const 1.0))
    )
  )
  (func (export "pra_ui_ani_cw_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 1.0))
      (f64.add (f64.add (f64.abs (f64.const 2.0)) (f64.abs (f64.const 1.0))) (f64.const 1.0))
    )
  )
)
