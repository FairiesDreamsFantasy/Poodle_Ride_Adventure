;; SPDX-License-Identifier: GPL-3.0-or-later
;; Canonical Gemini 3.5/4.x model catalog compliance and temperature/safety bound clamping.
(module
  (func (export "pra_gai_def_const_primary") (result f64)
    (f64.const 4.0)
  )
  (func (export "pra_gai_def_const_denom") (result f64)
    (f64.const 3.8)
  )
  (func (export "pra_gai_def_const_bias") (result f64)
    (f64.const 0.7)
  )
  (func (export "pra_gai_def_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 4.0)
      )
      (f64.max (f64.const 3.8) (f64.const 1.0))
    )
  )
  (func (export "pra_gai_def_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 0.7))
      (f64.add (f64.add (f64.abs (f64.const 4.0)) (f64.abs (f64.const 0.7))) (f64.const 1.0))
    )
  )
)
