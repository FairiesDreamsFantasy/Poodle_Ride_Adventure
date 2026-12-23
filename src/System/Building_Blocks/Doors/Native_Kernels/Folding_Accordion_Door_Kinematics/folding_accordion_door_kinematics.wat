;; SPDX-License-Identifier: GPL-3.0-or-later
;; Multi-Panel Bi-Fold & Accordion Door Stack Depth & Pantograph Linkage Angle
(module
  (func (export "pra_bb_dor_fld_const_one") (result f64)
    (f64.const 6.0)
  )
  (func (export "pra_bb_dor_fld_const_two") (result f64)
    (f64.const 0.18)
  )
  (func (export "pra_bb_dor_fld_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 0.18))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
