;; SPDX-License-Identifier: GPL-3.0-or-later
;; Storybook 16:00-03:00 Night Wellness Blue-Light Filter & Solar Diurnal Irradiance
(module
  (func (export "pra_bb_wld_clm_const_one") (result f64)
    (f64.const 1361.0)
  )
  (func (export "pra_bb_wld_clm_const_two") (result f64)
    (f64.const 16.0)
  )
  (func (export "pra_bb_wld_clm_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 16.0))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
