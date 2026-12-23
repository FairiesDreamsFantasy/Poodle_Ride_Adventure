;; SPDX-License-Identifier: GPL-3.0-or-later
;; Rasta-Manor Cellar (Y=1320) & Tea Room Doorway Portal Validator
(module
  (func (export "pra_bb_dwy_const_one") (result f64)
    (f64.const 1320.0)
  )
  (func (export "pra_bb_dwy_const_two") (result f64)
    (f64.const 16.0)
  )
  (func (export "pra_bb_dwy_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 16.0))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
