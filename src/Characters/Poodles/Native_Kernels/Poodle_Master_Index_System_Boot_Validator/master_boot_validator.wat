;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (memory (export "mem") 1)

  ;; Night Mode wellness schedule strictly 16:00 through 03:00
  (func (export "is_night_wellness_hour") (param $hour_24 i32) (result i32)
    (local $h i32)
    (local.set $h (i32.rem_u (local.get $hour_24) (i32.const 24)))
    (i32.or (i32.ge_u (local.get $h) (i32.const 16))
            (i32.le_u (local.get $h) (i32.const 3)))
  )

  ;; Validate pre-launch invariants and return 0 when clean
  (func (export "validate_boot")
    (param $cpu_count i32) (param $start_level i32)
    (param $hud_bottom f64) (param $canvas_top f64)
    (param $bios_ok i32) (param $zero_fallback_ok i32) (result i32)
    (local $err i32)
    (local.set $err (i32.const 0))
    (if (i32.or (i32.lt_u (local.get $cpu_count) (i32.const 1))
                (i32.eqz (local.get $bios_ok)))
      (then (local.set $err (i32.or (local.get $err) (i32.const 1)))))
    (if (f64.gt (local.get $hud_bottom) (f64.add (local.get $canvas_top) (f64.const 1e-9)))
      (then (local.set $err (i32.or (local.get $err) (i32.const 2)))))
    (if (i32.ne (local.get $start_level) (i32.const 0))
      (then (local.set $err (i32.or (local.get $err) (i32.const 4)))))
    (if (i32.eqz (local.get $zero_fallback_ok))
      (then (local.set $err (i32.or (local.get $err) (i32.const 8)))))
    (local.get $err)
  )
)
