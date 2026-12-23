;; SPDX-License-Identifier: GPL-3.0-or-later
;; Truss 2x2 Stiffness Determinant & Condition Number Solver
(module
  (func (export "pra_bb_pyb_const_one") (result f64)
    (f64.const 1e-9)
  )
  (func (export "pra_bb_pyb_const_two") (result f64)
    (f64.const 1e6)
  )
  (func (export "pra_bb_pyb_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 1e6))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
