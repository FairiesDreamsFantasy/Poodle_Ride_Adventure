;; SPDX-License-Identifier: GPL-3.0-or-later
;; Encodes HedgePath 100/200/400/800m (328/656/1312/2624ft) spacing & proximity beep cadence (100/300/600ft).
(module
  (func (export "pra_bb_obs_lat_const_one") (result f64)
    (f64.const 328.0)
  )
  (func (export "pra_bb_obs_lat_const_two") (result f64)
    (f64.const 2624.0)
  )
  (func (export "pra_bb_obs_lat_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 2624.0))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
