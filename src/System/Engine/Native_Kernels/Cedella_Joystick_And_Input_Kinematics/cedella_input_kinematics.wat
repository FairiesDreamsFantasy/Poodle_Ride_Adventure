;; SPDX-License-Identifier: GPL-3.0-or-later
;; cedella_input_kinematics.wat — WebAssembly Cedella 180 deg/s rotation & deadzone math
(module
  (memory (export "memory") 1)

  ;; Smooth Cedella rotation step (180 deg/s) wrapped to [0, 360)
  (func (export "cedella_rotate")
    (param $heading f64) (param $dir f64) (param $dt f64) (result f64)
    (local $next f64)
    (local.set $next (f64.add (local.get $heading) (f64.mul (f64.mul (local.get $dir) (f64.const 180.0)) (local.get $dt))))
    (block $done
      (loop $wrap_neg
        (br_if $done (f64.ge (local.get $next) (f64.const 0.0)))
        (local.set $next (f64.add (local.get $next) (f64.const 360.0)))
        (br $wrap_neg)))
    (block $done2
      (loop $wrap_pos
        (br_if $done2 (f64.lt (local.get $next) (f64.const 360.0)))
        (local.set $next (f64.sub (local.get $next) (f64.const 360.0)))
        (br $wrap_pos)))
    (local.get $next))

  ;; Quantize heading to 45-deg compass sector (0=N..7=NW)
  (func (export "compass_sector") (param $heading f64) (result i32)
    (i32.rem_u
      (i32.trunc_f64_u (f64.floor (f64.div (f64.add (local.get $heading) (f64.const 22.5)) (f64.const 45.0))))
      (i32.const 8)))

  ;; Touch deck visibility predicate: hidden if keyboard or gamepad connected
  (func (export "touch_deck_visible") (param $kbd i32) (param $pad i32) (result i32)
    (i32.eqz (i32.or (local.get $kbd) (local.get $pad))))
)
