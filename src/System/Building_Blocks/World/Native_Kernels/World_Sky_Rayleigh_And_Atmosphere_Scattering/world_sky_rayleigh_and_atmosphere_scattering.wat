;; SPDX-License-Identifier: GPL-3.0-or-later
;; Rayleigh Spectral Wavelength Scattering & Scale-Height Air Pressure Decay
(module
  (func (export "pra_bb_wld_sky_const_one") (result f64)
    (f64.const 8500.0)
  )
  (func (export "pra_bb_wld_sky_const_two") (result f64)
    (f64.const 450.0)
  )
  (func (export "pra_bb_wld_sky_eval_scalar") (param $p1 f64) (param $p2 f64) (param $p3 f64) (result f64)
    (f64.add
      (f64.mul (f64.abs (local.get $p1)) (f64.const 450.0))
      (f64.add (f64.abs (local.get $p2)) (f64.abs (local.get $p3)))
    )
  )
)
