;; SPDX-License-Identifier: GPL-3.0-or-later
;; Protected 19.5-ft Sky Ramp & Cellar Ramp Tarcist Geometry
(module
  (func (export "pra_bb_rmp_const_one") (result f64)
    (f64.const 19.5)
  )
  (func (export "pra_bb_rmp_const_two") (result f64)
    (f64.const 60.0)
  )
  (func (export "pra_bb_rmp_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 60.0))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
