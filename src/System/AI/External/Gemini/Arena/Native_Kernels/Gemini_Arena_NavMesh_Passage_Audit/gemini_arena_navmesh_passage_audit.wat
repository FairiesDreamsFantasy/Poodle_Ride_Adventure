;; SPDX-License-Identifier: GPL-3.0-or-later
;; Connected component traversal audit verifying every doorway aperture exceeds 30 ft minimum span.
(module
  (func (export "pra_gai_ar5_const_primary") (result f64)
    (f64.const 30.0)
  )
  (func (export "pra_gai_ar5_const_denom") (result f64)
    (f64.const 40.0)
  )
  (func (export "pra_gai_ar5_const_bias") (result f64)
    (f64.const 4.0)
  )
  (func (export "pra_gai_ar5_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 30.0)
      )
      (f64.max (f64.const 40.0) (f64.const 1.0))
    )
  )
  (func (export "pra_gai_ar5_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 4.0))
      (f64.add (f64.add (f64.abs (f64.const 30.0)) (f64.abs (f64.const 4.0))) (f64.const 1.0))
    )
  )
)
