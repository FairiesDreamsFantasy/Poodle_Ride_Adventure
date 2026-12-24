;; SPDX-License-Identifier: GPL-3.0-or-later
;; World level sector coordinates, StoryBook DecisionZone mount persistence, and WandasWarpHouse restoration bounds.
(module
  (func (export "pra_lvl_w01_const_primary") (result f64)
    (f64.const 400.0)
  )
  (func (export "pra_lvl_w01_const_denom") (result f64)
    (f64.const 100.0)
  )
  (func (export "pra_lvl_w01_const_bias") (result f64)
    (f64.const 12.0)
  )
  (func (export "pra_lvl_w01_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 400.0)
      )
      (f64.max (f64.const 100.0) (f64.const 1.0))
    )
  )
  (func (export "pra_lvl_w01_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 12.0))
      (f64.add (f64.add (f64.abs (f64.const 400.0)) (f64.abs (f64.const 12.0))) (f64.const 1.0))
    )
  )
)
