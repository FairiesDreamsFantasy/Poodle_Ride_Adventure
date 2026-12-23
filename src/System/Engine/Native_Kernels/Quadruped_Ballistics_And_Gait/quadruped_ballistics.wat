;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Quadruped Gait & Jump Ballistics Kernel (WebAssembly Text)

(module
  (memory (export "memory") 1)

  ;; Constants: g = 32.1740485564 ft/s^2, ft_to_m = 0.3048
  (func $is_babylonian (export "is_babylonian") (param $lineage i32) (result i32)
    (i32.or
      (i32.eq (local.get $lineage) (i32.const 90))
      (i32.eq (local.get $lineage) (i32.const 91)))
  )

  (func $gallop_period_ms (export "gallop_period_ms") (param $lineage i32) (result f64)
    (if (call $is_babylonian (local.get $lineage))
      (then (return (f64.const 0.0))))
    (if (i32.eq (local.get $lineage) (i32.const 3))
      (then (return (f64.const 300.0))))
    (f64.const 400.0)
  )

  (func $compute_apex_ft (export "compute_apex_ft") (param $vz0 f64) (result f64)
    (if (f64.le (local.get $vz0) (f64.const 0.0))
      (then (return (f64.const 0.0))))
    (f64.div
      (f64.mul (local.get $vz0) (local.get $vz0))
      (f64.const 64.3480971128))
  )

  (func $compute_flight_time_sec (export "compute_flight_time_sec") (param $vz0 f64) (result f64)
    (if (f64.le (local.get $vz0) (f64.const 0.0))
      (then (return (f64.const 0.0))))
    (f64.div
      (f64.mul (f64.const 2.0) (local.get $vz0))
      (f64.const 32.1740485564))
  )

  ;; Head stability law: headYOffset == poodleYOffset, independent of riderLeanRatio
  (func $compute_rider_y_offset (export "compute_rider_y_offset")
    (param $poodle_y f64) (param $lean_ratio f64) (result f64)
    (local $clamped f64)
    (local.set $clamped (f64.max (f64.const 0.0) (f64.min (f64.const 1.0) (local.get $lean_ratio))))
    (f64.sub (local.get $poodle_y) (f64.mul (f64.const 0.38) (local.get $clamped)))
  )

  (func $compute_head_y_offset (export "compute_head_y_offset")
    (param $poodle_y f64) (param $lean_ratio f64) (result f64)
    (drop (local.get $lean_ratio))
    (local.get $poodle_y)
  )

  ;; Impact impulse split: forelimbs 62%, hindlimbs 38%
  (func $forelimb_impulse_ns (export "forelimb_impulse_ns")
    (param $mass_kg f64) (param $impact_vz_ft_s f64) (result f64)
    (f64.mul
      (f64.mul (local.get $mass_kg) (f64.mul (f64.abs (local.get $impact_vz_ft_s)) (f64.const 0.3048)))
      (f64.const 0.62))
  )

  (func $hindlimb_impulse_ns (export "hindlimb_impulse_ns")
    (param $mass_kg f64) (param $impact_vz_ft_s f64) (result f64)
    (f64.mul
      (f64.mul (local.get $mass_kg) (f64.mul (f64.abs (local.get $impact_vz_ft_s)) (f64.const 0.3048)))
      (f64.const 0.38))
  )

  ;; Beat index 1-2-3 for gallop phase in [0, 1)
  (func $gallop_beat_index (export "gallop_beat_index") (param $phase f64) (result i32)
    (if (f64.lt (local.get $phase) (f64.const 0.28)) (then (return (i32.const 1))))
    (if (f64.lt (local.get $phase) (f64.const 0.60)) (then (return (i32.const 2))))
    (i32.const 3)
  )
)
