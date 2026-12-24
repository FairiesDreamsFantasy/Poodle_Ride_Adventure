;; SPDX-License-Identifier: GPL-3.0-or-later
;; Cross-language SPDX-License-Identifier: GPL-3.0-or-later header compliance checker.
(module
  (func (export "pra_sec_spd_const_primary") (result f64)
    (f64.const 1.0)
  )
  (func (export "pra_sec_spd_const_denom") (result f64)
    (f64.const 11.0)
  )
  (func (export "pra_sec_spd_const_bias") (result f64)
    (f64.const 1.0)
  )
  (func (export "pra_sec_spd_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 1.0)
      )
      (f64.max (f64.const 11.0) (f64.const 1.0))
    )
  )
  (func (export "pra_sec_spd_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 1.0))
      (f64.add (f64.add (f64.abs (f64.const 1.0)) (f64.abs (f64.const 1.0))) (f64.const 1.0))
    )
  )
)
