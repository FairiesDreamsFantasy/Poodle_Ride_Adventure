;; SPDX-License-Identifier: GPL-3.0-or-later
;; Drift Guard & Craftsmanship Invariant Monitor (WebAssembly Text)

(module
  (memory (export "memory") 1)

  ;; Relative error helper: |actual - expected| / max(|expected|, 1e-12)
  (func $rel_err (param $actual f64) (param $expected f64) (result f64)
    (local $denom f64)
    (local.set $denom (f64.abs (local.get $expected)))
    (if (f64.le (local.get $denom) (f64.const 1e-12))
      (then (local.set $denom (f64.const 1.0))))
    (f64.div
      (f64.abs (f64.sub (local.get $actual) (local.get $expected)))
      (local.get $denom)))

  ;; One-sided CUSUM step: max(0, prev + delta - k)
  (func (export "cusum_step_pos")
    (param $prev f64) (param $sample f64) (param $target f64) (param $k f64)
    (result f64)
    (local $next f64)
    (local.set $next
      (f64.sub
        (f64.add (local.get $prev) (f64.sub (local.get $sample) (local.get $target)))
        (local.get $k)))
    (if (f64.gt (local.get $next) (f64.const 0.0))
      (then (return (local.get $next))))
    (f64.const 0.0))

  ;; Negative-side CUSUM step: max(0, prev - delta - k)
  (func (export "cusum_step_neg")
    (param $prev f64) (param $sample f64) (param $target f64) (param $k f64)
    (result f64)
    (local $next f64)
    (local.set $next
      (f64.sub
        (f64.sub (local.get $prev) (f64.sub (local.get $sample) (local.get $target)))
        (local.get $k)))
    (if (f64.gt (local.get $next) (f64.const 0.0))
      (then (return (local.get $next))))
    (f64.const 0.0))

  ;; Classify CUSUM severity: 0=None, 1=Watch, 2=Warning, 3=Critical
  (func (export "cusum_severity") (param $s_pos f64) (param $s_neg f64) (param $h f64) (result i32)
    (local $peak f64)
    (local.set $peak (f64.max (local.get $s_pos) (local.get $s_neg)))
    (if (f64.ge (local.get $peak) (local.get $h))
      (then (return (i32.const 3))))
    (if (f64.ge (local.get $peak) (f64.mul (local.get $h) (f64.const 0.70)))
      (then (return (i32.const 2))))
    (if (f64.ge (local.get $peak) (f64.mul (local.get $h) (f64.const 0.40)))
      (then (return (i32.const 1))))
    (i32.const 0))

  ;; EWMA smoothed mean update
  (func (export "ewma_next_mean") (param $prev f64) (param $sample f64) (param $lambda f64) (result f64)
    (f64.add
      (f64.mul (local.get $lambda) (local.get $sample))
      (f64.mul (f64.sub (f64.const 1.0) (local.get $lambda)) (local.get $prev))))

  ;; Verify Standardization "A" Head Stability (head_y tracks poodle_y independently of rider_y)
  (func (export "head_stability_ok")
    (param $head_y f64) (param $poodle_y f64) (param $tol f64) (result i32)
    (f64.le (f64.abs (f64.sub (local.get $head_y) (local.get $poodle_y))) (local.get $tol)))

  ;; Verify strict 19.5-ft Sky Ramp width, 0.5125 Abigay bark gain, HUD above canvas, and Level 0 start
  ;; Returns bitmask of broken invariants (0 == all clean)
  (func (export "audit_core_invariants")
    (param $abigay_bark f64)
    (param $sky_ramp_ft f64)
    (param $hud_top f64)
    (param $canvas_top f64)
    (param $start_level i32)
    (param $rel_tol f64)
    (result i32)
    (local $mask i32)
    (local.set $mask (i32.const 0))
    (if (f64.gt (call $rel_err (local.get $abigay_bark) (f64.const 0.5125)) (local.get $rel_tol))
      (then (local.set $mask (i32.or (local.get $mask) (i32.const 1)))))
    (if (f64.gt (call $rel_err (local.get $sky_ramp_ft) (f64.const 19.5)) (local.get $rel_tol))
      (then (local.set $mask (i32.or (local.get $mask) (i32.const 8)))))
    (if (f64.ge (local.get $hud_top) (local.get $canvas_top))
      (then (local.set $mask (i32.or (local.get $mask) (i32.const 32)))))
    (if (i32.ne (local.get $start_level) (i32.const 0))
      (then (local.set $mask (i32.or (local.get $mask) (i32.const 64)))))
    (local.get $mask))
)
