;; SPDX-License-Identifier: GPL-3.0-or-later
;; Flooring Constitutive Acoustic Impedance & Poodle Traction
(module
  (func (export "pra_bb_flr_const_one") (result f64)
    (f64.const 1.48e6)
  )
  (func (export "pra_bb_flr_const_two") (result f64)
    (f64.const 0.42)
  )
  (func (export "pra_bb_flr_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 0.42))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
