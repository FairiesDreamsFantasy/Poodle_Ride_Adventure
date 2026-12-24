;; SPDX-License-Identifier: GPL-3.0-or-later
;; Structural Manor Pillar Euler Buckling & Base Slab Punching Shear Calculator
(module
  (func (export "pra_bb_obs_pil_const_one") (result f64)
    (f64.const 9.8696044)
  )
  (func (export "pra_bb_obs_pil_const_two") (result f64)
    (f64.const 1.65)
  )
  (func (export "pra_bb_obs_pil_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 1.65))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
