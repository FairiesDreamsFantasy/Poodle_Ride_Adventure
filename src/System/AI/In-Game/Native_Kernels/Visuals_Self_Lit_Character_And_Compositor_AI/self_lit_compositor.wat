;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Visuals Self-Lit Character & Compositor AI (WebAssembly Text)
;; Exports 3-stage self-lit brightness invariant, circadian blue-light gain,
;; world ambient alpha lookup, and DPI-aligned pixelation block size.

(module
  (memory (export "memory") 1)

  (func $is_wellness (export "pra_ai_comp_is_wellness_hour") (param $hour24 i32) (result i32)
    (local $h i32)
    (local.set $h (i32.rem_u (local.get $hour24) (i32.const 24)))
    (i32.or (i32.ge_u (local.get $h) (i32.const 16)) (i32.le_u (local.get $h) (i32.const 3)))
  )

  ;; Blue channel spectral gain: 0.74 during 16:00-03:00 wellness hours, else 1.0
  (func (export "pra_ai_comp_blue_gain") (param $hour24 i32) (param $wellness_on i32) (result f64)
    (select (f64.const 0.74) (f64.const 1.0)
            (i32.and (local.get $wellness_on) (call $is_wellness (local.get $hour24))))
  )

  ;; World ambient shading alpha: 0=Day(0.0), 1=Evening(0.24), 2=Night(0.56), 3=DarkRoom(0.72)
  (func (export "pra_ai_comp_world_alpha") (param $mode i32) (result f64)
    (if (i32.eq (local.get $mode) (i32.const 1)) (then (return (f64.const 0.24))))
    (if (i32.eq (local.get $mode) (i32.const 2)) (then (return (f64.const 0.56))))
    (if (i32.eq (local.get $mode) (i32.const 3)) (then (return (f64.const 0.72))))
    (f64.const 0.0)
  )

  ;; Stage-3 character brightness is strictly invariant at 1.0 across all lighting modes
  (func (export "pra_ai_comp_character_brightness") (param $mode i32) (result f64)
    (drop (local.get $mode))
    (f64.const 1.0)
  )

  ;; Retro integer pixel block size aligned to DPR
  (func (export "pra_ai_comp_pixel_block") (param $retro_on i32) (param $dpr f64) (result i32)
    (local $scaled i32)
    (if (i32.eqz (local.get $retro_on)) (then (return (i32.const 1))))
    (local.set $scaled (i32.trunc_f64_s (f64.nearest (f64.mul (f64.const 2.0) (f64.max (f64.const 1.0) (local.get $dpr))))))
    (select (local.get $scaled) (i32.const 2) (i32.ge_s (local.get $scaled) (i32.const 2)))
  )
)
