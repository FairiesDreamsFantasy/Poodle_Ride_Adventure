;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Rider Controller "A" Dual Action, Auto-Hide Touch Deck & Cedella Joystick Router

  (func (export "pra_rdr_ctrl_touch_visible")
    (param $form_factor i32)
    (param $kbd_connected i32)
    (param $ctrl_connected i32)
    (result i32)
    (if (result i32)
      (i32.and
        (i32.or
          (i32.eq (local.get $form_factor) (i32.const 1))
          (i32.eq (local.get $form_factor) (i32.const 2))
        )
        (i32.and
          (i32.eq (local.get $kbd_connected) (i32.const 0))
          (i32.eq (local.get $ctrl_connected) (i32.const 0))
        )
      )
      (then (i32.const 1))
      (else (i32.const 0))
    )
  )

  (func (export "pra_rdr_ctrl_a_button_action")
    (param $in_play i32)
    (param $interactable_in_range i32)
    (result i32)
    ;; Returns 2 = INTERACT, 1 = JUMP, 3 = UI_NAVIGATE
    (if (result i32) (i32.eq (local.get $in_play) (i32.const 0))
      (then (i32.const 3))
      (else
        (if (result i32) (i32.ne (local.get $interactable_in_range) (i32.const 0))
          (then (i32.const 2))
          (else (i32.const 1))
        )
      )
    )
  )

  (func (export "pra_rdr_ctrl_cedella_yaw_delta_deg")
    (param $turn_axis f64)
    (param $delta_sec f64)
    (result f64)
    (local $axis f64)
    (local $dt f64)
    (local.set $axis
      (if (result f64) (f64.lt (local.get $turn_axis) (f64.const -1.0))
        (then (f64.const -1.0))
        (else
          (if (result f64) (f64.gt (local.get $turn_axis) (f64.const 1.0))
            (then (f64.const 1.0))
            (else (local.get $turn_axis))
          )
        )
      )
    )
    (local.set $dt
      (if (result f64) (f64.lt (local.get $delta_sec) (f64.const 0.0))
        (then (f64.const 0.0))
        (else
          (if (result f64) (f64.gt (local.get $delta_sec) (f64.const 0.25))
            (then (f64.const 0.25))
            (else (local.get $delta_sec))
          )
        )
      )
    )
    (f64.mul (f64.mul (local.get $axis) (f64.const 180.0)) (local.get $dt))
  )
)
