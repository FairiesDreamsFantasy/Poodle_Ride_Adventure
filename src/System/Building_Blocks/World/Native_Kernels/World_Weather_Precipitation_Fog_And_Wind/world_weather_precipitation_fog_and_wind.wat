;; SPDX-License-Identifier: GPL-3.0-or-later
;; Rain Terminal Velocity, Beer-Lambert Fog Visibility & Snow/Wind Chill Index
(module
  (func (export "pra_bb_wld_wth_const_one") (result f64)
    (f64.const 3.912)
  )
  (func (export "pra_bb_wld_wth_const_two") (result f64)
    (f64.const 0.45)
  )
  (func (export "pra_bb_wld_wth_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 0.45))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
