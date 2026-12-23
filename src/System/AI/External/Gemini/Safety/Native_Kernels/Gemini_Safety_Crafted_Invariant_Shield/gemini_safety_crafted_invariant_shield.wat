;; SPDX-License-Identifier: GPL-3.0-or-later
;; Immutable crafted dimension check guarding 19.5 ft Sky Ramp and Level 0 Rasta-Manor start.
(module
  (func (export "pra_gai_sf2_const_primary") (result f64)
    (f64.const 19.5)
  )
  (func (export "pra_gai_sf2_const_denom") (result f64)
    (f64.const 1320.0)
  )
  (func (export "pra_gai_sf2_const_bias") (result f64)
    (f64.const 4000.0)
  )
  (func (export "pra_gai_sf2_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 19.5)
      )
      (f64.max (f64.const 1320.0) (f64.const 1.0))
    )
  )
  (func (export "pra_gai_sf2_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 4000.0))
      (f64.add (f64.add (f64.abs (f64.const 19.5)) (f64.abs (f64.const 4000.0))) (f64.const 1.0))
    )
  )
)
