;; SPDX-License-Identifier: GPL-3.0-or-later
;; Rasta-Cave Tunnel Arch Acoustics, Mountain Talus Friction Angle & Volcano Flux
(module
  (func (export "pra_bb_wld_geo_const_one") (result f64)
    (f64.const 34.0)
  )
  (func (export "pra_bb_wld_geo_const_two") (result f64)
    (f64.const 5.670374e-8)
  )
  (func (export "pra_bb_wld_geo_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 5.670374e-8))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
