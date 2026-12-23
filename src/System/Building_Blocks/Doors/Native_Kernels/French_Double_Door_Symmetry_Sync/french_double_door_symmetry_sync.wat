;; SPDX-License-Identifier: GPL-3.0-or-later
;; Bi-Parting French Door Mirror Angle Sync, Mullion Glass Mullion Stress & Latch
(module
  (func (export "pra_bb_dor_frn_const_one") (result f64)
    (f64.const 1.8)
  )
  (func (export "pra_bb_dor_frn_const_two") (result f64)
    (f64.const 1.5)
  )
  (func (export "pra_bb_dor_frn_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 1.5))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
