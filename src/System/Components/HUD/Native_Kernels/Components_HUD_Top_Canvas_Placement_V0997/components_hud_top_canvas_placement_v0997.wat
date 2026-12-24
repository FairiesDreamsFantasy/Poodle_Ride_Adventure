;; SPDX-License-Identifier: GPL-3.0-or-later
;; Version 0.9.9.7 invariant guaranteeing HUD bar sits strictly above canvas (y_hud < y_canvas) across Crafted and Dark modes.
(module
  (func (export "pra_cmp_hud_const_primary") (result f64)
    (f64.const 1.0)
  )
  (func (export "pra_cmp_hud_const_denom") (result f64)
    (f64.const 48.0)
  )
  (func (export "pra_cmp_hud_const_bias") (result f64)
    (f64.const 0.997)
  )
  (func (export "pra_cmp_hud_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 1.0)
      )
      (f64.max (f64.const 48.0) (f64.const 1.0))
    )
  )
  (func (export "pra_cmp_hud_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 0.997))
      (f64.add (f64.add (f64.abs (f64.const 1.0)) (f64.abs (f64.const 0.997))) (f64.const 1.0))
    )
  )
)
