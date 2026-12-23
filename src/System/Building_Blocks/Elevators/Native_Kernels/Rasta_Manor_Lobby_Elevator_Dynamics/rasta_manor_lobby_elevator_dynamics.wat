;; SPDX-License-Identifier: GPL-3.0-or-later
;; Rasta-Manor Northeast Lobby Elevator (12x12 ft, 3 Floors) Kinematics
(module
  (func (export "pra_bb_elv_const_one") (result f64)
    (f64.const 12.0)
  )
  (func (export "pra_bb_elv_const_two") (result f64)
    (f64.const 3.0)
  )
  (func (export "pra_bb_elv_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 3.0))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
