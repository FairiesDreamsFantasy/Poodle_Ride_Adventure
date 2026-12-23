;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (func $clasp_tension_n (export "clasp_tension_n") (param $mass_kg f64) (param $pivot_m f64) (param $omega f64) (param $grip_n f64) (result f64)
    (local $vsq f64)
    (local.set $vsq (f64.mul (f64.mul (local.get $pivot_m) (local.get $omega))
                             (f64.mul (local.get $pivot_m) (local.get $omega))))
    (f64.add
      (f64.mul (local.get $mass_kg) (f64.add (f64.const 9.80665) (f64.div (local.get $vsq) (f64.max (local.get $pivot_m) (f64.const 0.015)))))
      (f64.max (local.get $grip_n) (f64.const 0.0))
    )
  )

  (func $horizontal_diamond_aspect (export "horizontal_diamond_aspect") (result f64)
    (f64.const 1.6250)
  )
)
