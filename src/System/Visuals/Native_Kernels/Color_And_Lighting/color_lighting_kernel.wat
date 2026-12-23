;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Colorimetry, WCAG 2.1 & Night Mode Kernel (WebAssembly Text)

(module
  (memory (export "memory") 1)

  ;; Circadian wellness schedule: Night Mode active strictly from 16:00 to 03:00
  (func (export "is_night_mode_hour") (param $hour24 i32) (result i32)
    (local $h i32)
    (local.set $h (i32.rem_u (local.get $hour24) (i32.const 24)))
    (i32.or
      (i32.ge_u (local.get $h) (i32.const 16))
      (i32.lt_u (local.get $h) (i32.const 3))
    )
  )

  (func (export "night_mode_strength") (param $hour24 i32) (param $minute i32) (result f64)
    (local $h i32)
    (local $m i32)
    (local.set $h (i32.rem_u (local.get $hour24) (i32.const 24)))
    (local.set $m (local.get $minute))
    (if (i32.gt_u (local.get $m) (i32.const 59))
      (then (local.set $m (i32.const 59)))
    )
    (if (i32.eqz (i32.or (i32.ge_u (local.get $h) (i32.const 16)) (i32.lt_u (local.get $h) (i32.const 3))))
      (then (return (f64.const 0.0)))
    )
    (if (i32.and (i32.eq (local.get $h) (i32.const 16)) (i32.lt_u (local.get $m) (i32.const 30)))
      (then
        (return
          (f64.add
            (f64.const 0.35)
            (f64.mul (f64.const 0.65) (f64.div (f64.convert_i32_u (local.get $m)) (f64.const 30.0)))
          )
        )
      )
    )
    (f64.const 1.0)
  )

  ;; WCAG 2.1 Contrast Ratio from linear relative luminances L1, L2
  (func (export "wcag_contrast_ratio") (param $lum_a f64) (param $lum_b f64) (result f64)
    (local $hi f64)
    (local $lo f64)
    (local.set $hi (f64.max (local.get $lum_a) (local.get $lum_b)))
    (local.set $lo (f64.min (local.get $lum_a) (local.get $lum_b)))
    (f64.div
      (f64.add (local.get $hi) (f64.const 0.05))
      (f64.add (local.get $lo) (f64.const 0.05))
    )
  )

  ;; Rec. 709 Relative Luminance from linear R, G, B
  (func (export "linear_luminance") (param $r f64) (param $g f64) (param $b f64) (result f64)
    (f64.add
      (f64.add
        (f64.mul (f64.const 0.2126) (local.get $r))
        (f64.mul (f64.const 0.7152) (local.get $g))
      )
      (f64.mul (f64.const 0.0722) (local.get $b))
    )
  )
)
