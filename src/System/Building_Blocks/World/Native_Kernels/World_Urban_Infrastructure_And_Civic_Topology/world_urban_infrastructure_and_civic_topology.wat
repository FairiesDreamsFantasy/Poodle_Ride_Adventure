;; SPDX-License-Identifier: GPL-3.0-or-later
;; Cities, City Parts & Landmark Places Street-Grid Density & Pedestrian Flow
(module
  (func (export "pra_bb_wld_urb_const_one") (result f64)
    (f64.const 8.0)
  )
  (func (export "pra_bb_wld_urb_const_two") (result f64)
    (f64.const 24.0)
  )
  (func (export "pra_bb_wld_urb_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 24.0))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
