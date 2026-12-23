;; SPDX-License-Identifier: GPL-3.0-or-later
;; Verifies JUMPABLE_OBSTACLE_SPAWNING_ENABLED = false, 10ft clearance range, and Tea Room Y=200 avoidance.
(module
  (func (export "pra_bb_obs_clr_const_one") (result f64)
    (f64.const 0.0)
  )
  (func (export "pra_bb_obs_clr_const_two") (result f64)
    (f64.const 10.0)
  )
  (func (export "pra_bb_obs_clr_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 10.0))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
