;; SPDX-License-Identifier: GPL-3.0-or-later
;; Beer-Lambert Leaf-Area-Index Canopy Transmittance (Great Garden & Woodlands)
(module
  (func (export "pra_bb_wld_can_const_one") (result f64)
    (f64.const 0.58)
  )
  (func (export "pra_bb_wld_can_const_two") (result f64)
    (f64.const 0.82)
  )
  (func (export "pra_bb_wld_can_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 0.82))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
