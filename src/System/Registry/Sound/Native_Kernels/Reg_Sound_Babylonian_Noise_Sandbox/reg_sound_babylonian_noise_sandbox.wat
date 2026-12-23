;; SPDX-License-Identifier: GPL-3.0-or-later
;; Sandboxes Olga-Olivia & Priscilla superficial noise from crafted/classic poodle audio.
(module
  (func (export "pra_reg_snd_bab_const_primary") (result f64)
    (f64.const 1.0)
  )
  (func (export "pra_reg_snd_bab_const_denom") (result f64)
    (f64.const 0.0)
  )
  (func (export "pra_reg_snd_bab_const_bias") (result f64)
    (f64.const 1.0)
  )
  (func (export "pra_reg_snd_bab_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 1.0)
      )
      (f64.max (f64.const 0.0) (f64.const 1.0))
    )
  )
  (func (export "pra_reg_snd_bab_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 1.0))
      (f64.add (f64.add (f64.abs (f64.const 1.0)) (f64.abs (f64.const 1.0))) (f64.const 1.0))
    )
  )
)
