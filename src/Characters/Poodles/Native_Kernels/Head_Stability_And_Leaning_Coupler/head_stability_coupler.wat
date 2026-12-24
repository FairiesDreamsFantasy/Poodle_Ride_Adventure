;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (func $decoupled_head_y (export "decoupled_head_y") (param $poodle_y f64) (param $rider_drop f64) (result f64)
    (drop (local.get $rider_drop))
    (local.get $poodle_y)
  )

  (func $cervical_pitch_compensation (export "cervical_pitch_compensation") (param $lean_rad f64) (result f64)
    (f64.mul (f64.neg (local.get $lean_rad)) (f64.const 0.65))
  )

  (func $collar_grip_tension (export "collar_grip_tension") (param $stretch_m f64) (param $vel_mps f64) (result f64)
    (f64.max
      (f64.const 0.0)
      (f64.add
        (f64.mul (f64.const 185.0) (local.get $stretch_m))
        (f64.mul (f64.const 24.5) (local.get $vel_mps))
      )
    )
  )
)
