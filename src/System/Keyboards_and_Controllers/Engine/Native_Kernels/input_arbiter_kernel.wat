;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Unified Input Arbiter Kernel (WebAssembly Text)
;; Deterministic modality hysteresis, edge-mask calculation, and normalized
;; dual-axis vector synthesis in zero-allocation linear memory.

(module
  (memory (export "memory") 1)

  ;; Linear memory layout:
  ;; 0x0000 : i32 prev_held_mask
  ;; 0x0004 : i32 curr_held_mask
  ;; 0x0008 : i32 ui_context (0 = gameplay, >0 = UI modal/storybook/inventory)
  ;; 0x000C : i32 hw_flags (bit0 = keyboard_connected, bit1 = gamepad_connected, bit2 = touch_capable)
  ;; 0x0010 : f64 last_hardware_ms
  ;; 0x0018 : f64 hysteresis_ms (default 250.0)
  ;; 0x0020 : f32 axis_x
  ;; 0x0024 : f32 axis_y

  (func (export "init_arbiter") (param $touch_capable i32)
    (i32.store (i32.const 0) (i32.const 0))
    (i32.store (i32.const 4) (i32.const 0))
    (i32.store (i32.const 8) (i32.const 0))
    (i32.store (i32.const 12) (i32.shl (i32.ne (local.get $touch_capable) (i32.const 0)) (i32.const 2)))
    (f64.store (i32.const 16) (f64.const -10000.0))
    (f64.store (i32.const 24) (f64.const 250.0))
    (f32.store (i32.const 32) (f32.const 0.0))
    (f32.store (i32.const 36) (f32.const 0.0))
  )

  (func (export "set_hardware_presence") (param $kb i32) (param $gp i32) (param $now_ms f64)
    (local $old_flags i32)
    (local $touch_bit i32)
    (local $new_flags i32)
    (local.set $old_flags (i32.load (i32.const 12)))
    (local.set $touch_bit (i32.and (local.get $old_flags) (i32.const 4)))
    (local.set $new_flags
      (i32.or
        (local.get $touch_bit)
        (i32.or
          (i32.ne (local.get $kb) (i32.const 0))
          (i32.shl (i32.ne (local.get $gp) (i32.const 0)) (i32.const 1))
        )
      )
    )
    (i32.store (i32.const 12) (local.get $new_flags))
    (if (i32.or (local.get $kb) (local.get $gp))
      (then
        (f64.store (i32.const 16) (local.get $now_ms))
      )
    )
  )

  (func (export "should_show_touch_controls") (param $now_ms f64) (result i32)
    (local $flags i32)
    (local $elapsed f64)
    (local.set $flags (i32.load (i32.const 12)))
    ;; Must be touch capable (bit 2)
    (if (i32.eqz (i32.and (local.get $flags) (i32.const 4)))
      (then (return (i32.const 0)))
    )
    ;; Must have neither keyboard (bit 0) nor gamepad (bit 1) connected
    (if (i32.ne (i32.and (local.get $flags) (i32.const 3)) (i32.const 0))
      (then (return (i32.const 0)))
    )
    (local.set $elapsed (f64.sub (local.get $now_ms) (f64.load (i32.const 16))))
    (f64.ge (local.get $elapsed) (f64.load (i32.const 24)))
  )

  (func (export "set_ui_context") (param $ctx i32)
    (i32.store (i32.const 8) (local.get $ctx))
    (if (i32.ne (local.get $ctx) (i32.const 0))
      (then
        ;; Clear lower 6 movement bits in curr_held_mask
        (i32.store
          (i32.const 4)
          (i32.and (i32.load (i32.const 4)) (i32.const -64))
        )
        (f32.store (i32.const 32) (f32.const 0.0))
        (f32.store (i32.const 36) (f32.const 0.0))
      )
    )
  )

  (func (export "set_action_state") (param $slot i32) (param $pressed i32)
    (local $ctx i32)
    (local $mask i32)
    (local $bit i32)
    (if (i32.ge_u (local.get $slot) (i32.const 32))
      (then (return))
    )
    (local.set $ctx (i32.load (i32.const 8)))
    (if (i32.and (i32.ne (local.get $ctx) (i32.const 0)) (i32.lt_u (local.get $slot) (i32.const 6)))
      (then (return))
    )
    (local.set $mask (i32.load (i32.const 4)))
    (local.set $bit (i32.shl (i32.const 1) (local.get $slot)))
    (if (local.get $pressed)
      (then (local.set $mask (i32.or (local.get $mask) (local.get $bit))))
      (else (local.set $mask (i32.and (local.get $mask) (i32.xor (local.get $bit) (i32.const -1)))))
    )
    (i32.store (i32.const 4) (local.get $mask))
  )

  (func (export "compute_pressed_edges") (result i32)
    (local $prev i32)
    (local $curr i32)
    (local.set $prev (i32.load (i32.const 0)))
    (local.set $curr (i32.load (i32.const 4)))
    (i32.and (local.get $curr) (i32.xor (local.get $prev) (i32.const -1)))
  )

  (func (export "compute_released_edges") (result i32)
    (local $prev i32)
    (local $curr i32)
    (local.set $prev (i32.load (i32.const 0)))
    (local.set $curr (i32.load (i32.const 4)))
    (i32.and (local.get $prev) (i32.xor (local.get $curr) (i32.const -1)))
  )

  (func (export "commit_frame")
    (i32.store (i32.const 0) (i32.load (i32.const 4)))
  )

  (func (export "clamp_unit_vector_mag") (param $vx f32) (param $vy f32) (result f32)
    (local $mag f32)
    (local.set $mag
      (f32.sqrt
        (f32.add
          (f32.mul (local.get $vx) (local.get $vx))
          (f32.mul (local.get $vy) (local.get $vy))
        )
      )
    )
    (if (result f32) (f32.gt (local.get $mag) (f32.const 1.0))
      (then (f32.const 1.0))
      (else (local.get $mag))
    )
  )
)
