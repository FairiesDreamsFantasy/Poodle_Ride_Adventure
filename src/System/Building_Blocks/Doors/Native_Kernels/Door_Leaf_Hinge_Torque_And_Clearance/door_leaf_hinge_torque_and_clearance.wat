;; SPDX-License-Identifier: GPL-3.0-or-later
;; Swinging Door Hinge Spring Torque, Swing Swept Radius & Tea Room Aperture
(module
  (func (export "pra_bb_dor_hng_const_one") (result f64)
    (f64.const 30.0)
  )
  (func (export "pra_bb_dor_hng_const_two") (result f64)
    (f64.const 40.0)
  )
  (func (export "pra_bb_dor_hng_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 40.0))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
