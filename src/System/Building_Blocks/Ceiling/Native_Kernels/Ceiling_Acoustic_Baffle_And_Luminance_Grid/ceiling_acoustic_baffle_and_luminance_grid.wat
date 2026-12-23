;; SPDX-License-Identifier: GPL-3.0-or-later
;; 6x6 Coffered Ceiling Acoustic Baffle Sabine Absorption & Chandelier Pulse
(module
  (func (export "pra_bb_clg_baf_const_one") (result f64)
    (f64.const 6.0)
  )
  (func (export "pra_bb_clg_baf_const_two") (result f64)
    (f64.const 6.0)
  )
  (func (export "pra_bb_clg_baf_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 6.0))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
