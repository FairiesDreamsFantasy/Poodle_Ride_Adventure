;; SPDX-License-Identifier: GPL-3.0-or-later
;; Door Frame Lintel & Jamb Deflection Kernel
(module
  (func (export "pra_bb_dfr_const_one") (result f64)
    (f64.const 20.0)
  )
  (func (export "pra_bb_dfr_const_two") (result f64)
    (f64.const 20.0)
  )
  (func (export "pra_bb_dfr_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 20.0))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
