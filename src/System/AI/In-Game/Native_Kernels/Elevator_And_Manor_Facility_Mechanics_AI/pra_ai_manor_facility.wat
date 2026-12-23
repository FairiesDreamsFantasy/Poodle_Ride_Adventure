;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Elevator & Manor Facility Mechanics AI (WebAssembly Text)
;; Level 0 Rasta-Manor starting-point guard, Sky Ramp 19.5 ft check, NE Lobby
;; Elevator quadrant & floor beep pitch, and Dishwasher Room pipe safety checks.

(module
  (memory (export "memory") 1)

  ;; Elevator floor arrival beep frequency (Hz)
  (func (export "pra_ai_manor_floor_beep_hz") (param $floor i32) (result f64)
    (f64.add (f64.const 880.0) (f64.mul (f64.const 55.0) (f64.convert_i32_s (local.get $floor))))
  )

  ;; Elevator motor hum frequency (Hz) scaled by travel speed [0..10.5 ft/s]
  (func (export "pra_ai_manor_motor_hum_hz") (param $speed_ft_s f64) (result f64)
    (local $ratio f64)
    (local.set $ratio (f64.min (f64.const 1.0) (f64.max (f64.const 0.0) (f64.div (local.get $speed_ft_s) (f64.const 10.5)))))
    (f64.add (f64.const 58.0) (f64.mul (f64.const 24.0) (local.get $ratio)))
  )

  ;; Validates Rasta-Manor Lobby Elevator resides in Northeast corner
  (func (export "pra_ai_manor_is_ne_corner")
    (param $x_ft f64) (param $y_ft f64) (param $lobby_w f64) (param $lobby_h f64)
    (result i32)
    (if (i32.or (f64.le (local.get $lobby_w) (f64.const 0.0))
                (f64.le (local.get $lobby_h) (f64.const 0.0)))
      (then (return (i32.const 0)))
    )
    (i32.and
      (i32.and (f64.ge (local.get $x_ft) (f64.mul (f64.const 0.65) (local.get $lobby_w)))
               (f64.le (local.get $x_ft) (local.get $lobby_w)))
      (i32.and (f64.ge (local.get $y_ft) (f64.const 0.0))
               (f64.le (local.get $y_ft) (f64.mul (f64.const 0.35) (local.get $lobby_h))))
    )
  )

  ;; Dishwasher Room supply pressure safety check [35..80 psi] & red valve "ON"
  (func (export "pra_ai_manor_dishwasher_valve_safe")
    (param $red_valve_on i32)
    (param $pressure_psi f64)
    (result i32)
    (if (i32.eqz (local.get $red_valve_on)) (then (return (i32.const 0))))
    (i32.and (f64.ge (local.get $pressure_psi) (f64.const 35.0))
             (f64.le (local.get $pressure_psi) (f64.const 80.0)))
  )

  ;; Level 0 protected structure audit (start_level == 0, sky_ramp == 19.5 ft, NE elevator, valve ON)
  (func (export "pra_ai_manor_audit_level0")
    (param $start_level i32)
    (param $sky_ramp_ft f64)
    (param $elev_x f64)
    (param $elev_y f64)
    (param $lobby_w f64)
    (param $lobby_h f64)
    (param $valve_on i32)
    (result i32)
    (i32.and
      (i32.and
        (i32.eq (local.get $start_level) (i32.const 0))
        (f64.le (f64.abs (f64.sub (local.get $sky_ramp_ft) (f64.const 19.5))) (f64.const 0.000001)))
      (i32.and
        (call 2 (local.get $elev_x) (local.get $elev_y) (local.get $lobby_w) (local.get $lobby_h))
        (i32.ne (local.get $valve_on) (i32.const 0)))
    )
  )
)
