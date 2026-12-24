;; SPDX-License-Identifier: GPL-3.0-or-later
;; Octile distance weight & doorway 30-40ft passability lookup registry.
(module
  (func (export "pra_reg_ai_nav_const_primary") (result f64)
    (f64.const 1.41421356)
  )
  (func (export "pra_reg_ai_nav_const_denom") (result f64)
    (f64.const 30.0)
  )
  (func (export "pra_reg_ai_nav_const_bias") (result f64)
    (f64.const 200.0)
  )
  (func (export "pra_reg_ai_nav_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 1.41421356)
      )
      (f64.max (f64.const 30.0) (f64.const 1.0))
    )
  )
  (func (export "pra_reg_ai_nav_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 200.0))
      (f64.add (f64.add (f64.abs (f64.const 1.41421356)) (f64.abs (f64.const 200.0))) (f64.const 1.0))
    )
  )
)
