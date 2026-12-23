;; SPDX-License-Identifier: GPL-3.0-or-later
;; Brick/Stone Block Thermal Expansion & Contraction Joint Calculator
(module
  (func (export "pra_bb_asmt_const_one") (result f64)
    (f64.const 1.1e-5)
  )
  (func (export "pra_bb_asmt_const_two") (result f64)
    (f64.const 0.375)
  )
  (func (export "pra_bb_asmt_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 0.375))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
