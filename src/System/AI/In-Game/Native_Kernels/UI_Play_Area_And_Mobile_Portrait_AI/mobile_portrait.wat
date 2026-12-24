;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — UI Play Area & Mobile Portrait AI (WebAssembly Text)
;; Exports Landscape/Phone/Tablet classifier, hardware keyboard/controller touch-hiding arbiter,
;; version 0.9.9.7 HUD-above-canvas invariant validator, and retro-upper canvas height solver.

(module
  (memory (export "memory") 1)

  ;; Viewport classifier: 0=Landscape, 1=PhonePortrait (<600px), 2=TabletPortrait (>=600px)
  (func (export "pra_ai_portrait_classify") (param $w f64) (param $h f64) (result i32)
    (if (f64.ge (local.get $w) (local.get $h))
      (then (return (i32.const 0)))
    )
    (if (f64.ge (local.get $w) (f64.const 600.0))
      (then (return (i32.const 2)))
    )
    (i32.const 1)
  )

  ;; Touch deck visibility arbiter: hides touch controls when keyboard OR controller is connected
  (func (export "pra_ai_portrait_should_show_touch")
    (param $touch_capable i32) (param $kb_connected i32) (param $ctrl_connected i32) (result i32)
    (i32.and
      (i32.ne (local.get $touch_capable) (i32.const 0))
      (i32.and (i32.eqz (local.get $kb_connected)) (i32.eqz (local.get $ctrl_connected))))
  )

  ;; Version 0.9.9.7 HUD-above-canvas invariant: hud_top_y + hud_h <= canvas_top_y
  (func (export "pra_ai_portrait_verify_hud_above_canvas")
    (param $hud_top_y f64) (param $hud_h f64) (param $canvas_top_y f64) (result i32)
    (f64.le (f64.add (local.get $hud_top_y) (local.get $hud_h))
            (f64.add (local.get $canvas_top_y) (f64.const 1e-6)))
  )

  ;; Retro upper-landscape canvas height bounded by available vertical play height
  (func (export "pra_ai_portrait_retro_canvas_h")
    (param $viewport_w f64) (param $remaining_h f64) (param $is_tablet i32) (result f64)
    (local $margin f64)
    (local $target_h f64)
    (local.set $margin (select (f64.const 24.0) (f64.const 12.0) (local.get $is_tablet)))
    (local.set $target_h (f64.mul (f64.sub (local.get $viewport_w) (local.get $margin)) (f64.const 0.68)))
    (f64.min (local.get $target_h) (f64.max (f64.const 120.0) (local.get $remaining_h)))
  )
)
