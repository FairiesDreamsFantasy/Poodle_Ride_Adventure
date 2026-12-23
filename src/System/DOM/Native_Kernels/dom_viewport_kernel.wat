;; SPDX-License-Identifier: GPL-3.0-or-later
;; src/System/DOM/Native_Kernels/dom_viewport_kernel.wat
;; WebAssembly Text module for deterministic DOM viewport layout, cyclic focus-trap indexing,
;; HUD-above-canvas invariant validation, and Q16 60Hz frame-budget normalization.

(module
  ;; Classify orientation: 0 = Landscape, 1 = PhonePortrait (<600), 2 = TabletPortrait (>=600)
  (func (export "classify_orientation") (param $w i32) (param $h i32) (result i32)
    (if (result i32) (i32.ge_s (local.get $w) (local.get $h))
      (then (i32.const 0))
      (else
        (if (result i32) (i32.lt_s (local.get $w) (i32.const 600))
          (then (i32.const 1))
          (else (i32.const 2))
        )
      )
    )
  )

  ;; Compute canvas top Y strictly below safeTop + menuH + hudH (v0.9.9.7 HUD-above-canvas invariant)
  (func (export "solve_canvas_top_px")
    (param $safe_top i32) (param $menu_h i32) (param $hud_h i32) (result i32)
    (i32.add (i32.add (local.get $safe_top) (local.get $menu_h)) (local.get $hud_h))
  )

  ;; Compute retro upper-landscape canvas height: min(avail_h, max(140, (width * 5) / 8))
  (func (export "solve_retro_canvas_height")
    (param $width i32) (param $avail_h i32) (result i32)
    (local $target i32)
    (local.set $target (i32.div_s (i32.mul (local.get $width) (i32.const 5)) (i32.const 8)))
    (if (i32.lt_s (local.get $target) (i32.const 140))
      (then (local.set $target (i32.const 140)))
    )
    (if (result i32) (i32.gt_s (local.get $target) (local.get $avail_h))
      (then (local.get $avail_h))
      (else (local.get $target))
    )
  )

  ;; Cyclic focus-trap indexer with wrap-around protection
  (func (export "cycle_focus_index")
    (param $current i32) (param $count i32) (param $delta i32) (result i32)
    (local $next i32)
    (if (i32.le_s (local.get $count) (i32.const 0))
      (then (return (i32.const -1)))
    )
    (local.set $next (i32.rem_s (i32.add (local.get $current) (local.get $delta)) (local.get $count)))
    (if (result i32) (i32.lt_s (local.get $next) (i32.const 0))
      (then (i32.add (local.get $next) (local.get $count)))
      (else (local.get $next))
    )
  )

  ;; Q16.16 60Hz frame budget ratio: (clamped_delta_ms * 60 * 65536) / 1000
  (func (export "frame_budget_ratio_q16") (param $delta_ms i32) (result i32)
    (local $c i32)
    (local.set $c (local.get $delta_ms))
    (if (i32.lt_s (local.get $c) (i32.const 1)) (then (local.set $c (i32.const 1))))
    (if (i32.gt_s (local.get $c) (i32.const 50)) (then (local.set $c (i32.const 50))))
    (i32.div_s (i32.mul (local.get $c) (i32.const 3932160)) (i32.const 1000))
  )
)
