;; SPDX-License-Identifier: GPL-3.0-or-later
;; Standardization A 400ms (Abigay/Anninne), AA 300ms (Abigail) & Nyhabinghi slow walks.
(module
  (func (export "pra_reg_snd_gal_const_primary") (result f64)
    (f64.const 400.0)
  )
  (func (export "pra_reg_snd_gal_const_denom") (result f64)
    (f64.const 300.0)
  )
  (func (export "pra_reg_snd_gal_const_bias") (result f64)
    (f64.const 3.0)
  )
  (func (export "pra_reg_snd_gal_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 400.0)
      )
      (f64.max (f64.const 300.0) (f64.const 1.0))
    )
  )
  (func (export "pra_reg_snd_gal_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 3.0))
      (f64.add (f64.add (f64.abs (f64.const 400.0)) (f64.abs (f64.const 3.0))) (f64.const 1.0))
    )
  )
)
