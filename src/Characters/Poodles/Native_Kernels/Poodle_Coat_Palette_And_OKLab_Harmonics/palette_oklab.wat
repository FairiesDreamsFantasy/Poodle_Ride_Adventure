;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; 16:00 through 03:00 Night Wellness window
  (func $is_night_wellness_hour (export "is_night_wellness_hour") (param $hour24 i32) (result i32)
    (local $h i32)
    (local.set $h (i32.rem_u (local.get $hour24) (i32.const 24)))
    (i32.or (i32.ge_u (local.get $h) (i32.const 16)) (i32.lt_u (local.get $h) (i32.const 3)))
  )

  (func $relative_luminance (export "relative_luminance") (param $r_lin f64) (param $g_lin f64) (param $b_lin f64) (result f64)
    (f64.add
      (f64.add
        (f64.mul (f64.const 0.2126) (local.get $r_lin))
        (f64.mul (f64.const 0.7152) (local.get $g_lin))
      )
      (f64.mul (f64.const 0.0722) (local.get $b_lin))
    )
  )
)
