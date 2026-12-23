;; SPDX-License-Identifier: GPL-3.0-or-later
;; Preserves Abigay Rose Kone immutable 0.5125 (+2.5%) yip gain curve.
(module
  (func (export "pra_reg_snd_abg_const_primary") (result f64)
    (f64.const 0.5125)
  )
  (func (export "pra_reg_snd_abg_const_denom") (result f64)
    (f64.const 0.5000)
  )
  (func (export "pra_reg_snd_abg_const_bias") (result f64)
    (f64.const 1.025)
  )
  (func (export "pra_reg_snd_abg_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 0.5125)
      )
      (f64.max (f64.const 0.5000) (f64.const 1.0))
    )
  )
  (func (export "pra_reg_snd_abg_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 1.025))
      (f64.add (f64.add (f64.abs (f64.const 0.5125)) (f64.abs (f64.const 1.025))) (f64.const 1.0))
    )
  )
)
