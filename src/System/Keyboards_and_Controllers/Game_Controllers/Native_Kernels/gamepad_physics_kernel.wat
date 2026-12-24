;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Gamepad Physics & Dual-Role 'A' Kernel (WebAssembly Text)
;; Scaled radial deadzone, cubic curve blending, Schmitt trigger hysteresis,
;; and Xbox/Nintendo/PlayStation 'A' button resolution.

(module
  (memory (export "memory") 1)

  ;; Memory map:
  ;; 0x0000 : f32 out_x
  ;; 0x0004 : f32 out_y
  ;; 0x0008 : i32 prev_a_pressed
  ;; 0x000C : i32 trigger_engaged

  (func $clamp_f32 (param $v f32) (param $lo f32) (param $hi f32) (result f32)
    (if (f32.lt (local.get $v) (local.get $lo))
      (then (return (local.get $lo)))
    )
    (if (f32.gt (local.get $v) (local.get $hi))
      (then (return (local.get $hi)))
    )
    (local.get $v)
  )

  ;; Shapes radial stick vector, writes out_x (0x0) & out_y (0x4), returns shaped magnitude
  (func (export "shape_stick")
    (param $raw_x f32) (param $raw_y f32)
    (param $inner f32) (param $outer f32) (param $cubic_blend f32)
    (result f32)
    (local $rx f32)
    (local $ry f32)
    (local $mag f32)
    (local $norm f32)
    (local $shaped f32)
    (local $inv f32)

    (local.set $rx (call $clamp_f32 (local.get $raw_x) (f32.const -1.0) (f32.const 1.0)))
    (local.set $ry (call $clamp_f32 (local.get $raw_y) (f32.const -1.0) (f32.const 1.0)))
    (local.set $mag
      (f32.sqrt
        (f32.add
          (f32.mul (local.get $rx) (local.get $rx))
          (f32.mul (local.get $ry) (local.get $ry))
        )
      )
    )

    (if (f32.le (local.get $mag) (local.get $inner))
      (then
        (f32.store (i32.const 0) (f32.const 0.0))
        (f32.store (i32.const 4) (f32.const 0.0))
        (return (f32.const 0.0))
      )
    )

    (local.set $norm
      (call $clamp_f32
        (f32.div
          (f32.sub (local.get $mag) (local.get $inner))
          (f32.sub (local.get $outer) (local.get $inner))
        )
        (f32.const 0.0)
        (f32.const 1.0)
      )
    )
    (local.set $shaped
      (f32.add
        (f32.mul (f32.sub (f32.const 1.0) (local.get $cubic_blend)) (local.get $norm))
        (f32.mul
          (local.get $cubic_blend)
          (f32.mul (local.get $norm) (f32.mul (local.get $norm) (local.get $norm)))
        )
      )
    )
    (local.set $inv (f32.div (f32.const 1.0) (local.get $mag)))
    (f32.store (i32.const 0) (f32.mul (f32.mul (local.get $rx) (local.get $inv)) (local.get $shaped)))
    (f32.store (i32.const 4) (f32.mul (f32.mul (local.get $ry) (local.get $inv)) (local.get $shaped)))
    (local.get $shaped)
  )

  ;; Dual-Role 'A' resolution: 0=Idle, 1=Jump, 2=Interact, 3=UiConfirm
  ;; vendor: 0=Xbox, 1=Nintendo, 2=PlayStation, 3=Generic
  (func (export "resolve_button_a")
    (param $vendor i32) (param $raw_mask i32)
    (param $ui_modal i32) (param $interactable i32) (param $grounded i32)
    (result i32)
    (local $curr i32)
    (local $prev i32)
    (local $rising i32)

    (if (i32.eq (local.get $vendor) (i32.const 1))
      (then
        (local.set $curr (i32.ne (i32.and (local.get $raw_mask) (i32.const 3)) (i32.const 0)))
      )
      (else
        (local.set $curr (i32.ne (i32.and (local.get $raw_mask) (i32.const 1)) (i32.const 0)))
      )
    )

    (local.set $prev (i32.load (i32.const 8)))
    (i32.store (i32.const 8) (local.get $curr))
    (local.set $rising (i32.and (local.get $curr) (i32.eqz (local.get $prev))))

    (if (i32.eqz (local.get $rising))
      (then (return (i32.const 0)))
    )
    (if (local.get $ui_modal)
      (then (return (i32.const 3)))
    )
    (if (local.get $interactable)
      (then (return (i32.const 2)))
    )
    (if (local.get $grounded)
      (then (return (i32.const 1)))
    )
    (i32.const 0)
  )

  ;; Schmitt trigger hysteresis check (0.45 engage / 0.25 release)
  (func (export "update_trigger_hysteresis") (param $val f32) (result i32)
    (local $engaged i32)
    (local.set $engaged (i32.load (i32.const 12)))
    (if (i32.and (i32.eqz (local.get $engaged)) (f32.ge (local.get $val) (f32.const 0.45)))
      (then
        (local.set $engaged (i32.const 1))
      )
      (else
        (if (i32.and (local.get $engaged) (f32.le (local.get $val) (f32.const 0.25)))
          (then (local.set $engaged (i32.const 0)))
        )
      )
    )
    (i32.store (i32.const 12) (local.get $engaged))
    (local.get $engaged)
  )
)
