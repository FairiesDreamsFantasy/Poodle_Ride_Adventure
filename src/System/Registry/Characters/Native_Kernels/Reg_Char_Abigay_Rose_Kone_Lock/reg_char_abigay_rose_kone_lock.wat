;; SPDX-License-Identifier: GPL-3.0-or-later
;; Abigay Rose Kone immutable 0.5125 bark, 400ms 1-2-3 gallop, warm dry nose & 1.040 petting.
(module
  (func (export "pra_reg_ch_abg_const_primary") (result f64)
    (f64.const 0.5125)
  )
  (func (export "pra_reg_ch_abg_const_denom") (result f64)
    (f64.const 400.0)
  )
  (func (export "pra_reg_ch_abg_const_bias") (result f64)
    (f64.const 1.040)
  )
  (func (export "pra_reg_ch_abg_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 0.5125)
      )
      (f64.max (f64.const 400.0) (f64.const 1.0))
    )
  )
  (func (export "pra_reg_ch_abg_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 1.040))
      (f64.add (f64.add (f64.abs (f64.const 0.5125)) (f64.abs (f64.const 1.040))) (f64.const 1.0))
    )
  )
)
