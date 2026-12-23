;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — UI Ads Policy & Interstitial Cadence AI (WebAssembly Text)
;; Exports 8-level interstitial cadence check, 30s Skip / 120s Auto-Continue FSM,
;; Revive Zone 13 gate, and luminance contrast helper.

(module
  (memory (export "memory") 1)

  (global $state (mut i32) (i32.const 0))
  (global $elapsed_sec (mut f64) (f64.const 0.0))
  (global $muted (mut i32) (i32.const 0))
  (global $revive_uses (mut i32) (i32.const 0))

  ;; Triggers on 8->9, 16->17, 24->25...
  (func (export "pra_ai_ads_should_trigger_level_break") (param $from_lvl i32) (param $to_lvl i32) (result i32)
    (i32.and
      (i32.gt_u (local.get $from_lvl) (i32.const 0))
      (i32.and
        (i32.eq (local.get $to_lvl) (i32.add (local.get $from_lvl) (i32.const 1)))
        (i32.eqz (i32.rem_u (local.get $from_lvl) (i32.const 8)))))
  )

  ;; Revive Zone 13 eligibility
  (func (export "pra_ai_ads_can_revive_z13") (param $zone_id i32) (param $max_revives i32) (result i32)
    (i32.and
      (i32.eq (local.get $zone_id) (i32.const 13))
      (i32.lt_u (global.get $revive_uses) (select (local.get $max_revives) (i32.const 1) (i32.gt_u (local.get $max_revives) (i32.const 0)))))
  )

  (func (export "pra_ai_ads_begin") (param $is_revive_z13 i32)
    (global.set $state (i32.const 1))
    (global.set $elapsed_sec (f64.const 0.0))
    (global.set $muted (i32.const 1))
    (if (local.get $is_revive_z13)
      (then (global.set $revive_uses (i32.add (global.get $revive_uses) (i32.const 1))))
    )
  )

  ;; Advance timer; returns 1 when auto-completed at 120s
  (func (export "pra_ai_ads_tick") (param $dt_sec f64) (result i32)
    (if (i32.or (i32.eq (global.get $state) (i32.const 1)) (i32.eq (global.get $state) (i32.const 2)))
      (then
        (global.set $elapsed_sec (f64.add (global.get $elapsed_sec) (f64.max (f64.const 0.0) (local.get $dt_sec))))
        (if (f64.ge (global.get $elapsed_sec) (f64.const 30.0))
          (then (global.set $state (i32.const 2)))
        )
        (if (f64.ge (global.get $elapsed_sec) (f64.const 120.0))
          (then
            (global.set $state (i32.const 3))
            (global.set $muted (i32.const 0))
            (return (i32.const 1))
          )
        )
      )
    )
    (i32.const 0)
  )

  ;; Request Skip Ad (allowed at >= 30.0s)
  (func (export "pra_ai_ads_request_skip") (result i32)
    (if (i32.eq (global.get $state) (i32.const 2))
      (then
        (global.set $state (i32.const 3))
        (global.set $muted (i32.const 0))
        (return (i32.const 1))
      )
    )
    (i32.const 0)
  )

  ;; Fast squared-gamma luminance contrast approximation
  (func (export "pra_ai_ads_contrast_ratio_approx")
    (param $r1 f64) (param $g1 f64) (param $b1 f64)
    (param $r2 f64) (param $g2 f64) (param $b2 f64)
    (result f64)
    (local $l1 f64)
    (local $l2 f64)
    (local.set $l1 (f64.add (f64.mul (f64.const 0.2126) (f64.mul (local.get $r1) (local.get $r1)))
                   (f64.add (f64.mul (f64.const 0.7152) (f64.mul (local.get $g1) (local.get $g1)))
                            (f64.mul (f64.const 0.0722) (f64.mul (local.get $b1) (local.get $b1))))))
    (local.set $l2 (f64.add (f64.mul (f64.const 0.2126) (f64.mul (local.get $r2) (local.get $r2)))
                   (f64.add (f64.mul (f64.const 0.7152) (f64.mul (local.get $g2) (local.get $g2)))
                            (f64.mul (f64.const 0.0722) (f64.mul (local.get $b2) (local.get $b2))))))
    (f64.div (f64.add (f64.max (local.get $l1) (local.get $l2)) (f64.const 0.05))
             (f64.add (f64.min (local.get $l1) (local.get $l2)) (f64.const 0.05)))
  )
)
