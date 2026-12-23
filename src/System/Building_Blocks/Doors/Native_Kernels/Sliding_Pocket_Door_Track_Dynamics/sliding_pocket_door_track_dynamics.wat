;; SPDX-License-Identifier: GPL-3.0-or-later
;; Horizontal Sliding Door Roller Friction, Momentum Damper & Pocket Overlap
(module
  (func (export "pra_bb_dor_sld_const_one") (result f64)
    (f64.const 0.025)
  )
  (func (export "pra_bb_dor_sld_const_two") (result f64)
    (f64.const 4.5)
  )
  (func (export "pra_bb_dor_sld_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 4.5))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
