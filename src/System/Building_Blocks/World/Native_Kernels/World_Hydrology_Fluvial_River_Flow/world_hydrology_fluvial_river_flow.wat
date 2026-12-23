;; SPDX-License-Identifier: GPL-3.0-or-later
;; Manning Open-Channel River, Stream & Creek Hydraulics (Great Garden River Bridge)
(module
  (func (export "pra_bb_wld_hyd_const_one") (result f64)
    (f64.const 0.035)
  )
  (func (export "pra_bb_wld_hyd_const_two") (result f64)
    (f64.const 9.80665)
  )
  (func (export "pra_bb_wld_hyd_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 9.80665))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
