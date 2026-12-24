;; SPDX-License-Identifier: GPL-3.0-or-later
;; Deterministic SD fill-rate budget controller ensuring smooth 60 FPS on constrained hardware.
(module
  (func (export "pra_vis_sd2_const_primary") (result f64)
    (f64.const 60.0)
  )
  (func (export "pra_vis_sd2_const_denom") (result f64)
    (f64.const 16.6667)
  )
  (func (export "pra_vis_sd2_const_bias") (result f64)
    (f64.const 1.0)
  )
  (func (export "pra_vis_sd2_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 60.0)
      )
      (f64.max (f64.const 16.6667) (f64.const 1.0))
    )
  )
  (func (export "pra_vis_sd2_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 1.0))
      (f64.add (f64.add (f64.abs (f64.const 60.0)) (f64.abs (f64.const 1.0))) (f64.const 1.0))
    )
  )
)
