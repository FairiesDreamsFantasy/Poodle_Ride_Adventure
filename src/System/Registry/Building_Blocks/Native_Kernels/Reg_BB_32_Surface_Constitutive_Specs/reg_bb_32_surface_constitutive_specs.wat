;; SPDX-License-Identifier: GPL-3.0-or-later
;; Canonical 32 indoor/outdoor substrate SI registry aligned with SurfaceImpactResonance.
(module
  (func (export "pra_reg_bb_32_const_primary") (result f64)
    (f64.const 32.0)
  )
  (func (export "pra_reg_bb_32_const_denom") (result f64)
    (f64.const 1.48e6)
  )
  (func (export "pra_reg_bb_32_const_bias") (result f64)
    (f64.const 1.0)
  )
  (func (export "pra_reg_bb_32_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 32.0)
      )
      (f64.max (f64.const 1.48e6) (f64.const 1.0))
    )
  )
  (func (export "pra_reg_bb_32_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 1.0))
      (f64.add (f64.add (f64.abs (f64.const 32.0)) (f64.abs (f64.const 1.0))) (f64.const 1.0))
    )
  )
)
