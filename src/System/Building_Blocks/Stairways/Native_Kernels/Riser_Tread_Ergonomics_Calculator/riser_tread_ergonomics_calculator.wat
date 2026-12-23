;; SPDX-License-Identifier: GPL-3.0-or-later
;; Blondel Stairway Riser-Tread Ergonomics & Pitch Verifier
(module
  (func (export "pra_bb_str_const_one") (result f64)
    (f64.const 24.0)
  )
  (func (export "pra_bb_str_const_two") (result f64)
    (f64.const 25.5)
  )
  (func (export "pra_bb_str_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 25.5))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
