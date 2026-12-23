;; SPDX-License-Identifier: GPL-3.0-or-later
;; terrain_elevation_slope.wat — WebAssembly bilinear elevation & 19.5-ft Sky Ramp checks
(module
  (memory (export "memory") 1)

  ;; Bilinear elevation interpolation over unit cell [0,1]^2
  (func (export "bilinear_z")
    (param $z00 f64) (param $z10 f64) (param $z01 f64) (param $z11 f64) (param $u f64) (param $v f64)
    (result f64)
    (local $z0 f64)
    (local $z1 f64)
    (local.set $z0 (f64.add (local.get $z00) (f64.mul (f64.sub (local.get $z10) (local.get $z00)) (local.get $u))))
    (local.set $z1 (f64.add (local.get $z01) (f64.mul (f64.sub (local.get $z11) (local.get $z01)) (local.get $u))))
    (f64.add (local.get $z0) (f64.mul (f64.sub (local.get $z1) (local.get $z0)) (local.get $v))))

  ;; Strict 19.5-ft Sky Ramp lateral bounds check (|wx - center_x| <= 9.75)
  (func (export "within_sky_ramp_width") (param $wx f64) (param $center_x f64) (result i32)
    (f64.le (f64.abs (f64.sub (local.get $wx) (local.get $center_x))) (f64.const 9.75)))

  ;; Uphill speed multiplier from sine of slope along travel direction
  (func (export "slope_speed_mult") (param $sin_along f64) (result f64)
    (if (f64.gt (local.get $sin_along) (f64.const 0.0))
      (then (return (f64.max (f64.const 0.35)
                             (f64.sub (f64.const 1.0) (f64.mul (f64.const 0.72) (local.get $sin_along)))))))
    (f64.min (f64.const 1.15)
             (f64.add (f64.const 1.0) (f64.mul (f64.const 0.22) (f64.neg (local.get $sin_along))))))
)
