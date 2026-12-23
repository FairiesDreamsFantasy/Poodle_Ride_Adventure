;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Visuals LOD & VRAM Budget AI (WebAssembly Text)
;; Exports RGBA8 surface byte estimation, iPadOS <=1200x800 @ DPR 1.0 clamping,
;; and PID quality scale updates.

(module
  (memory (export "memory") 1)

  (global $quality (mut f64) (f64.const 1.0))
  (global $integral (mut f64) (f64.const 0.0))
  (global $prev_err (mut f64) (f64.const 0.0))

  (func $clamp (param $v f64) (param $lo f64) (param $hi f64) (result f64)
    (f64.min (local.get $hi) (f64.max (local.get $lo) (local.get $v)))
  )

  ;; Estimate RGBA8 surface byte footprint (optional +33% mipchain)
  (func (export "pra_ai_vram_surface_bytes") (param $w i32) (param $h i32) (param $mips i32) (result i64)
    (local $base i64)
    (local.set $base (i64.mul (i64.mul (i64.extend_i32_u (local.get $w)) (i64.extend_i32_u (local.get $h))) (i64.const 4)))
    (if (result i64) (local.get $mips)
      (then (i64.div_u (i64.mul (local.get $base) (i64.const 4)) (i64.const 3)))
      (else (local.get $base))
    )
  )

  ;; Effective DPR cap: 1.0 on iPadOS Safari, 2.0 otherwise
  (func (export "pra_ai_vram_effective_dpr") (param $device_dpr f64) (param $is_ipad i32) (result f64)
    (f64.min (f64.max (f64.const 0.5) (local.get $device_dpr))
             (select (f64.const 1.0) (f64.const 2.0) (local.get $is_ipad)))
  )

  ;; Clamp canvas width to <=1200 on iPadOS Safari
  (func (export "pra_ai_vram_clamp_width") (param $raw_w f64) (param $raw_h f64) (param $is_ipad i32) (result i32)
    (local $cap_w f64) (local $cap_h f64) (local $scale f64)
    (local.set $cap_w (select (f64.const 1200.0) (f64.const 2560.0) (local.get $is_ipad)))
    (local.set $cap_h (select (f64.const 800.0)  (f64.const 1440.0) (local.get $is_ipad)))
    (local.set $scale (f64.min (f64.const 1.0) (f64.min (f64.div (local.get $cap_w) (f64.max (f64.const 1.0) (local.get $raw_w)))
                                                       (f64.div (local.get $cap_h) (f64.max (f64.const 1.0) (local.get $raw_h))))))
    (i32.trunc_f64_u (call $clamp (f64.nearest (f64.mul (local.get $raw_w) (local.get $scale))) (f64.const 160.0) (local.get $cap_w)))
  )

  ;; PID quality step given frame_ms and target_ms
  (func (export "pra_ai_vram_pid_step") (param $frame_ms f64) (param $target_ms f64) (result f64)
    (local $err f64)
    (local $deriv f64)
    (local $delta f64)
    (local.set $err (f64.div (f64.sub (local.get $target_ms) (call $clamp (local.get $frame_ms) (f64.const 2.0) (f64.const 200.0)))
                             (f64.max (f64.const 4.0) (local.get $target_ms))))
    (global.set $integral (call $clamp (f64.add (global.get $integral) (local.get $err)) (f64.const -8.0) (f64.const 8.0)))
    (local.set $deriv (f64.sub (local.get $err) (global.get $prev_err)))
    (global.set $prev_err (local.get $err))
    (local.set $delta
      (f64.add (f64.mul (f64.const 0.035) (local.get $err))
        (f64.add (f64.mul (f64.const 0.008) (global.get $integral))
                 (f64.mul (f64.const 0.015) (local.get $deriv)))))
    (global.set $quality (call $clamp (f64.add (global.get $quality) (local.get $delta)) (f64.const 0.50) (f64.const 1.00)))
    (global.get $quality)
  )
)
