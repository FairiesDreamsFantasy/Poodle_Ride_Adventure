;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — DOM Focus Trap & Modal Input Arbiter AI (WebAssembly Text)
;; Deterministic modal priority scoring, UI-mode gameplay lockout, circular index
;; stepping, conic spatial navigation cost, and HUD-above-canvas v0.9.9.7 check.

(module
  (memory (export "memory") 1)

  ;; Layer priority table matching C11/C++20/C# arbiter
  (func (export "pra_ai_dom_layer_priority") (param $kind i32) (result i32)
    (if (i32.eq (local.get $kind) (i32.const 0)) (then (return (i32.const 0))))
    (if (i32.eq (local.get $kind) (i32.const 1)) (then (return (i32.const 10))))
    (if (i32.eq (local.get $kind) (i32.const 2)) (then (return (i32.const 30))))
    (if (i32.eq (local.get $kind) (i32.const 3)) (then (return (i32.const 35))))
    (if (i32.eq (local.get $kind) (i32.const 4)) (then (return (i32.const 40))))
    (if (i32.eq (local.get $kind) (i32.const 5)) (then (return (i32.const 45))))
    (if (i32.eq (local.get $kind) (i32.const 6)) (then (return (i32.const 50))))
    (if (i32.eq (local.get $kind) (i32.const 7)) (then (return (i32.const 60))))
    (if (i32.eq (local.get $kind) (i32.const 8)) (then (return (i32.const 80))))
    (if (i32.eq (local.get $kind) (i32.const 9)) (then (return (i32.const 100))))
    (i32.const -1)
  )

  ;; Returns 1 if layer enforces UI-mode arrow/numpad isolation
  (func (export "pra_ai_dom_is_ui_mode") (param $kind i32) (result i32)
    (i32.ne (local.get $kind) (i32.const 0))
  )

  ;; Returns 1 if gameplay poodle movement is permitted (active_modal_depth == 0)
  (func (export "pra_ai_dom_poodle_movement_allowed")
    (param $modal_depth i32)
    (param $top_layer_kind i32)
    (result i32)
    (if (i32.gt_s (local.get $modal_depth) (i32.const 0))
      (then
        (if (i32.ne (local.get $top_layer_kind) (i32.const 0))
          (then (return (i32.const 0)))
        )
      )
    )
    (i32.const 1)
  )

  ;; Route keycode under modal depth and top layer kind
  ;; Route codes: 0=Blocked, 1=GameplayMove, 2=GameplayJump, 3=UiNavigate,
  ;;              4=UiActivate, 5=UiDismiss, 6=FocusCycle
  (func (export "pra_ai_dom_route_key")
    (param $modal_depth i32)
    (param $top_kind i32)
    (param $allow_esc i32)
    (param $key i32)
    (result i32)
    (local $ui_blocked i32)
    (local.set $ui_blocked
      (i32.and
        (i32.gt_s (local.get $modal_depth) (i32.const 0))
        (i32.ne (local.get $top_kind) (i32.const 0))
      )
    )
    (if (i32.eqz (local.get $ui_blocked))
      (then
        ;; Arrows 1..4 or Cedella Numpad 10 -> GameplayMove
        (if (i32.or
              (i32.and (i32.ge_s (local.get $key) (i32.const 1))
                       (i32.le_s (local.get $key) (i32.const 4)))
              (i32.eq (local.get $key) (i32.const 10)))
          (then (return (i32.const 1)))
        )
        ;; Space 8 or Gamepad A 11 -> GameplayJump
        (if (i32.or (i32.eq (local.get $key) (i32.const 8))
                    (i32.eq (local.get $key) (i32.const 11)))
          (then (return (i32.const 2)))
        )
        ;; Tab 5 / ShiftTab 6 -> FocusCycle
        (if (i32.or (i32.eq (local.get $key) (i32.const 5))
                    (i32.eq (local.get $key) (i32.const 6)))
          (then (return (i32.const 6)))
        )
        (return (i32.const 4))
      )
    )
    ;; UI mode active: Arrows -> UiNavigate (never GameplayMove)
    (if (i32.and (i32.ge_s (local.get $key) (i32.const 1))
                 (i32.le_s (local.get $key) (i32.const 4)))
      (then (return (i32.const 3)))
    )
    ;; Tab / ShiftTab -> FocusCycle
    (if (i32.or (i32.eq (local.get $key) (i32.const 5))
                (i32.eq (local.get $key) (i32.const 6)))
      (then (return (i32.const 6)))
    )
    ;; Enter 7 / Space 8 / Gamepad A 11 -> UiActivate
    (if (i32.or
          (i32.or (i32.eq (local.get $key) (i32.const 7))
                  (i32.eq (local.get $key) (i32.const 8)))
          (i32.eq (local.get $key) (i32.const 11)))
      (then (return (i32.const 4)))
    )
    ;; Escape 9 -> UiDismiss unless AdInterstitial (kind == 8) or disallow
    (if (i32.eq (local.get $key) (i32.const 9))
      (then
        (if (i32.and (i32.ne (local.get $top_kind) (i32.const 8))
                     (i32.ne (local.get $allow_esc) (i32.const 0)))
          (then (return (i32.const 5)))
          (else (return (i32.const 0)))
        )
      )
    )
    ;; Cedella numpad (10) and unknown keys blocked in UI mode
    (i32.const 0)
  )

  ;; Circular ring index computation for focus trap
  (func (export "pra_ai_dom_ring_step")
    (param $current_idx i32)
    (param $count i32)
    (param $direction i32)
    (result i32)
    (if (i32.le_s (local.get $count) (i32.const 0))
      (then (return (i32.const -1)))
    )
    (if (i32.ge_s (local.get $direction) (i32.const 0))
      (then
        (return (i32.rem_s (i32.add (local.get $current_idx) (i32.const 1)) (local.get $count)))
      )
    )
    (if (i32.le_s (local.get $current_idx) (i32.const 0))
      (then (return (i32.sub (local.get $count) (i32.const 1))))
    )
    (i32.sub (local.get $current_idx) (i32.const 1))
  )

  ;; W3C Spatial Navigation weighted conic cost metric (returns -1.0 if behind direction)
  (func (export "pra_ai_dom_spatial_cost")
    (param $dx f64)
    (param $dy f64)
    (param $ux f64)
    (param $uy f64)
    (result f64)
    (local $primary f64)
    (local $ortho f64)
    (local $dist2 f64)
    (local.set $primary
      (f64.add (f64.mul (local.get $dx) (local.get $ux))
               (f64.mul (local.get $dy) (local.get $uy)))
    )
    (if (f64.le (local.get $primary) (f64.const 1.0))
      (then (return (f64.const -1.0)))
    )
    (local.set $ortho
      (f64.abs
        (f64.add (f64.mul (local.get $dx) (f64.neg (local.get $uy)))
                 (f64.mul (local.get $dy) (local.get $ux))))
    )
    (local.set $dist2
      (f64.add (f64.mul (local.get $dx) (local.get $dx))
               (f64.mul (local.get $dy) (local.get $dy)))
    )
    (f64.add
      (f64.add (local.get $primary) (f64.mul (f64.const 2.25) (local.get $ortho)))
      (f64.div (f64.mul (f64.const 0.002) (local.get $dist2))
               (f64.add (local.get $primary) (f64.const 1.0)))
    )
  )

  ;; Validates HUD control bottom edge is strictly above canvas top (v0.9.9.7 rule)
  (func (export "pra_ai_dom_verify_hud_above_canvas")
    (param $hud_y f64)
    (param $hud_h f64)
    (param $canvas_top_px f64)
    (result i32)
    (if (f64.lt (local.get $canvas_top_px) (f64.const 0.0))
      (then (return (i32.const 0)))
    )
    (f64.le (f64.add (local.get $hud_y) (local.get $hud_h))
            (f64.add (local.get $canvas_top_px) (f64.const 0.5)))
  )
)
