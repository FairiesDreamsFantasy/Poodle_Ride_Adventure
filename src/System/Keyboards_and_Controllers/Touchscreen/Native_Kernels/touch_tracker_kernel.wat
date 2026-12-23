;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Multi-Touch Virtual Thumbstick & Palm Rejection Kernel (WebAssembly Text)

(module
  (memory (export "memory") 1)

  ;; Memory map:
  ;; 0x0000 : f32 stick_out_x
  ;; 0x0004 : f32 stick_out_y

  (func (export "is_palm_contact") (param $radius_px f32) (result i32)
    (f32.gt (local.get $radius_px) (f32.const 42.0))
  )

  (func (export "point_in_rect")
    (param $px f32) (param $py f32)
    (param $rx f32) (param $ry f32) (param $rw f32) (param $rh f32)
    (result i32)
    (i32.and
      (i32.and
        (f32.ge (local.get $px) (local.get $rx))
        (f32.le (local.get $px) (f32.add (local.get $rx) (local.get $rw)))
      )
      (i32.and
        (f32.ge (local.get $py) (local.get $ry))
        (f32.le (local.get $py) (f32.add (local.get $ry) (local.get $rh)))
      )
    )
  )

  ;; Computes normalized virtual thumbstick vector, writes out_x (0x0) & out_y (0x4)
  (func (export "solve_virtual_thumbstick")
    (param $touch_x f32) (param $touch_y f32)
    (param $center_x f32) (param $center_y f32)
    (param $inner_px f32) (param $outer_px f32)
    (result f32)
    (local $dx f32)
    (local $dy f32)
    (local $dist f32)
    (local $span f32)
    (local $norm f32)

    (local.set $dx (f32.sub (local.get $touch_x) (local.get $center_x)))
    (local.set $dy (f32.sub (local.get $touch_y) (local.get $center_y)))
    (local.set $dist
      (f32.sqrt
        (f32.add
          (f32.mul (local.get $dx) (local.get $dx))
          (f32.mul (local.get $dy) (local.get $dy))
        )
      )
    )

    (if (f32.le (local.get $dist) (local.get $inner_px))
      (then
        (f32.store (i32.const 0) (f32.const 0.0))
        (f32.store (i32.const 4) (f32.const 0.0))
        (return (f32.const 0.0))
      )
    )

    (local.set $span (f32.sub (local.get $outer_px) (local.get $inner_px)))
    (if (f32.lt (local.get $span) (f32.const 1.0))
      (then (local.set $span (f32.const 1.0)))
    )
    (local.set $norm (f32.div (f32.sub (local.get $dist) (local.get $inner_px)) (local.get $span)))
    (if (f32.gt (local.get $norm) (f32.const 1.0))
      (then (local.set $norm (f32.const 1.0)))
    )

    (f32.store (i32.const 0) (f32.mul (f32.div (local.get $dx) (local.get $dist)) (local.get $norm)))
    (f32.store (i32.const 4) (f32.mul (f32.div (local.get $dy) (local.get $dist)) (local.get $norm)))
    (local.get $norm)
  )

  ;; EMA velocity step: prev + alpha * (inst - prev)
  (func (export "ema_velocity_step") (param $prev f32) (param $inst f32) (param $alpha f32) (result f32)
    (f32.add
      (local.get $prev)
      (f32.mul (local.get $alpha) (f32.sub (local.get $inst) (local.get $prev)))
    )
  )
)
