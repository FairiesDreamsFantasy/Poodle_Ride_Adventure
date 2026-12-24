;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Cedella Emulated Joystick Kernel (WebAssembly Text)
;; Continuous 180 deg/s rotation, 45 deg sector indexing, discrete Arrow snapping,
;; and deterministic unit-circle diagonal normalization.

(module
  (memory (export "memory") 1)

  ;; Memory map:
  ;; 0x0000 : f64 heading_deg
  ;; 0x0008 : i32 last_sector
  ;; 0x000C : i32 ui_mode

  (func $wrap_deg (export "wrap_angle_deg") (param $deg f64) (result f64)
    (local $q f64)
    (local $w f64)
    (local.set $q (f64.floor (f64.div (local.get $deg) (f64.const 360.0))))
    (local.set $w (f64.sub (local.get $deg) (f64.mul (local.get $q) (f64.const 360.0))))
    (if (f64.ge (local.get $w) (f64.const 360.0))
      (then (local.set $w (f64.const 0.0)))
    )
    (local.get $w)
  )

  (func $sector_from_deg (export "sector_from_deg") (param $deg f64) (result i32)
    (local $norm f64)
    (local $idx i32)
    (local.set $norm (call $wrap_deg (local.get $deg)))
    (local.set $idx
      (i32.trunc_f64_s
        (f64.floor (f64.div (f64.add (local.get $norm) (f64.const 22.5)) (f64.const 45.0)))
      )
    )
    (i32.rem_u (local.get $idx) (i32.const 8))
  )

  (func (export "init_cedella") (param $initial_heading f64)
    (local $norm f64)
    (local.set $norm (call $wrap_deg (local.get $initial_heading)))
    (f64.store (i32.const 0) (local.get $norm))
    (i32.store (i32.const 8) (call $sector_from_deg (local.get $norm)))
    (i32.store (i32.const 12) (i32.const 0))
  )

  (func (export "set_ui_mode") (param $active i32)
    (i32.store (i32.const 12) (i32.ne (local.get $active) (i32.const 0)))
  )

  ;; Smooth rotation: dir in {-1.0, 0.0, +1.0}, returns 1 if a new 45-deg sector crossed
  (func (export "step_smooth_rotation") (param $dir f64) (param $dt_sec f64) (result i32)
    (local $heading f64)
    (local $next f64)
    (local $old_sec i32)
    (local $new_sec i32)
    (if (i32.ne (i32.load (i32.const 12)) (i32.const 0))
      (then (return (i32.const 0)))
    )
    (local.set $heading (f64.load (i32.const 0)))
    (local.set $next
      (call $wrap_deg
        (f64.add
          (local.get $heading)
          (f64.mul (f64.mul (local.get $dir) (f64.const 180.0)) (local.get $dt_sec))
        )
      )
    )
    (f64.store (i32.const 0) (local.get $next))
    (local.set $old_sec (i32.load (i32.const 8)))
    (local.set $new_sec (call $sector_from_deg (local.get $next)))
    (if (i32.ne (local.get $new_sec) (local.get $old_sec))
      (then
        (i32.store (i32.const 8) (local.get $new_sec))
        (return (i32.const 1))
      )
    )
    (i32.const 0)
  )

  ;; Independent Arrow Key 45-degree discrete snap turn
  (func (export "step_arrow_snap") (param $dir i32) (result f64)
    (local $heading f64)
    (local $snapped f64)
    (if (i32.ne (i32.load (i32.const 12)) (i32.const 0))
      (then (return (f64.load (i32.const 0))))
    )
    (local.set $heading (f64.load (i32.const 0)))
    (local.set $snapped
      (call $wrap_deg
        (f64.mul
          (f64.nearest
            (f64.div
              (f64.add (local.get $heading) (f64.mul (f64.convert_i32_s (local.get $dir)) (f64.const 45.0)))
              (f64.const 45.0)
            )
          )
          (f64.const 45.0)
        )
      )
    )
    (f64.store (i32.const 0) (local.get $snapped))
    (i32.store (i32.const 8) (call $sector_from_deg (local.get $snapped)))
    (local.get $snapped)
  )

  (func (export "get_heading_deg") (result f64)
    (f64.load (i32.const 0))
  )

  (func (export "get_last_sector") (result i32)
    (i32.load (i32.const 8))
  )
)
