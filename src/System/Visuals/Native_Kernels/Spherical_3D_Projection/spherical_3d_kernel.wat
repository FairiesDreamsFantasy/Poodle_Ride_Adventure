;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — 3D Spherical Projection & Head Stability Kernel (WebAssembly Text)

(module
  (memory (export "memory") 1)

  ;; Memory map:
  ;; 0x0000 : f64 screen_x
  ;; 0x0008 : f64 screen_y
  ;; 0x0010 : f64 screen_radius

  ;; Enforces Head Stability invariant:
  ;; group=1 (Head/Nose) -> local_y + poodle_y (ignores rider_y)
  ;; group=2 (Rider)     -> local_y + poodle_y + rider_y
  ;; group=0 (Torso)     -> local_y + poodle_y
  (func (export "head_stable_y")
    (param $group i32) (param $local_y f64) (param $poodle_y f64) (param $rider_y f64)
    (result f64)
    (if (result f64) (i32.eq (local.get $group) (i32.const 2))
      (then (f64.add (f64.add (local.get $local_y) (local.get $poodle_y)) (local.get $rider_y)))
      (else (f64.add (local.get $local_y) (local.get $poodle_y)))
    )
  )

  ;; Projects a view-space sphere (vx, vy, vz, radius) to screen coords + apparent radius
  ;; Returns 1 if visible, 0 if clipped
  (func (export "project_view_sphere")
    (param $vx f64) (param $vy f64) (param $vz f64) (param $radius f64)
    (param $focal_px f64) (param $cx f64) (param $cy f64)
    (result i32)
    (local $inv_z f64)
    (local $sr f64)

    (if (i32.or (f64.le (local.get $vz) (f64.const 0.25)) (f64.ge (local.get $vz) (f64.const 500.0)))
      (then (return (i32.const 0)))
    )

    (local.set $inv_z (f64.div (local.get $focal_px) (local.get $vz)))
    (local.set $sr (f64.mul (local.get $radius) (local.get $inv_z)))
    (f64.store (i32.const 0) (f64.add (local.get $cx) (f64.mul (local.get $vx) (local.get $inv_z))))
    (f64.store (i32.const 8) (f64.sub (local.get $cy) (f64.mul (local.get $vy) (local.get $inv_z))))
    (f64.store (i32.const 16) (local.get $sr))
    (f64.gt (local.get $sr) (f64.const 0.25))
  )

  (func (export "get_screen_x") (result f64) (f64.load (i32.const 0)))
  (func (export "get_screen_y") (result f64) (f64.load (i32.const 8)))
  (func (export "get_screen_radius") (result f64) (f64.load (i32.const 16)))
)
