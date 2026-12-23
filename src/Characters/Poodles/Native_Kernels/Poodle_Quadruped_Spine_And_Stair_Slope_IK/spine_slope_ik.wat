;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (memory (export "mem") 1)

  (func (export "sky_ramp_width_ft") (result f64) (f64.const 19.5))

  ;; Check if lateral offset falls within the 19.5 ft Sky Ramp aperture
  (func (export "is_inside_sky_ramp") (param $x_offset_ft f64) (result i32)
    (f64.le (f64.abs (local.get $x_offset_ft)) (f64.const 9.75))
  )

  ;; Head elevation is strictly locked to poodle_y (independent of rider_lean_y)
  (func (export "resolve_head_elevation") (param $poodle_y f64) (param $rider_lean_y f64) (result f64)
    (local.get $poodle_y)
  )

  ;; Quadratic Bezier spline along torso spine s in [0, 1]
  (func (export "eval_spine_bezier_y")
    (param $hip_y f64) (param $mid_y f64) (param $shoulder_y f64) (param $s f64) (result f64)
    (local $sc f64)
    (local $u f64)
    (local $ctrl f64)
    (local.set $sc (f64.max (f64.const 0.0) (f64.min (f64.const 1.0) (local.get $s))))
    (local.set $u (f64.sub (f64.const 1.0) (local.get $sc)))
    (local.set $ctrl
      (f64.sub (f64.mul (f64.const 2.0) (local.get $mid_y))
               (f64.mul (f64.const 0.5) (f64.add (local.get $hip_y) (local.get $shoulder_y)))))
    (f64.add
      (f64.mul (f64.mul (local.get $u) (local.get $u)) (local.get $hip_y))
      (f64.add
        (f64.mul (f64.const 2.0) (f64.mul (local.get $u) (f64.mul (local.get $sc) (local.get $ctrl))))
        (f64.mul (f64.mul (local.get $sc) (local.get $sc)) (local.get $shoulder_y))))
  )
)
