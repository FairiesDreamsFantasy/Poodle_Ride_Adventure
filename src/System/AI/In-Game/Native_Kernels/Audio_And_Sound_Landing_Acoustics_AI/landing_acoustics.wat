;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Audio & Sound Landing Acoustics AI (WebAssembly Text)
;; Computes acoustic impedance reflection, forelimb (62%) / hindlimb (38%) gains,
;; inter-limb cadence delay, Coulomb shear, and micro-skid duration with Babylonian guard.

(module
  (memory (export "memory") 1)

  (func $clamp (param $v f64) (param $lo f64) (param $hi f64) (result f64)
    (f64.min (local.get $hi) (f64.max (local.get $lo) (local.get $v)))
  )

  ;; Acoustic impedance reflection coefficient |(Zs - Zp) / (Zs + Zp)|
  (func $refl (export "pra_ai_land_reflection_coeff") (param $z_paw f64) (param $z_surf f64) (result f64)
    (local $zp f64)
    (local $zs f64)
    (local.set $zp (f64.max (f64.const 0.05) (local.get $z_paw)))
    (local.set $zs (f64.max (f64.const 0.05) (local.get $z_surf)))
    (f64.abs (f64.div (f64.sub (local.get $zs) (local.get $zp))
                      (f64.add (local.get $zs) (local.get $zp))))
  )

  ;; Forelimb touchdown gain (62% load share); returns 0.0 if Babylonian or paused
  (func (export "pra_ai_land_forelimb_gain")
    (param $v_vert f64) (param $mass_lb f64) (param $z_surf f64)
    (param $is_babylonian i32) (param $is_paused i32)
    (result f64)
    (local $energy f64)
    (local $stiff f64)
    (if (i32.or (local.get $is_babylonian) (local.get $is_paused))
      (then (return (f64.const 0.0)))
    )
    (local.set $energy
      (call $clamp
        (f64.mul (f64.div (f64.abs (local.get $v_vert)) (f64.const 18.0))
                 (f64.sqrt (f64.div (call $clamp (local.get $mass_lb) (f64.const 25.0) (f64.const 320.0)) (f64.const 120.0))))
        (f64.const 0.12) (f64.const 1.35)))
    (local.set $stiff (f64.add (f64.const 0.65) (f64.mul (f64.const 0.55) (call $refl (f64.const 1.55) (local.get $z_surf)))))
    (call $clamp (f64.mul (f64.mul (local.get $energy) (f64.const 0.62)) (f64.mul (local.get $stiff) (f64.const 1.30)))
                 (f64.const 0.08) (f64.const 1.00))
  )

  ;; Hindlimb cadence delay in ms (32..95ms)
  (func (export "pra_ai_land_hindlimb_delay_ms")
    (param $v_horiz f64) (param $is_running i32) (result f64)
    (local $base f64)
    (local $comp f64)
    (local.set $base (select (f64.const 44.0) (f64.const 72.0) (local.get $is_running)))
    (local.set $comp (call $clamp (f64.mul (f64.abs (local.get $v_horiz)) (f64.const 1.15)) (f64.const 0.0) (f64.const 28.0)))
    (call $clamp (f64.sub (local.get $base) (local.get $comp)) (f64.const 32.0) (f64.const 95.0))
  )

  ;; Coulomb braking shear gain
  (func (export "pra_ai_land_braking_shear")
    (param $mu f64) (param $v_horiz f64) (param $impact_energy f64) (result f64)
    (local $hnorm f64)
    (local.set $hnorm (call $clamp (f64.div (f64.abs (local.get $v_horiz)) (f64.const 24.0)) (f64.const 0.0) (f64.const 1.25)))
    (call $clamp
      (f64.mul (f64.mul (local.get $mu) (local.get $hnorm))
               (f64.mul (local.get $impact_energy) (f64.const 0.72)))
      (f64.const 0.0) (f64.const 0.90))
  )

  ;; Low-friction micro-skid duration in ms (0 if mu >= 0.30 or v_horiz <= 4.0)
  (func (export "pra_ai_land_micro_skid_ms")
    (param $mu f64) (param $v_horiz f64) (result f64)
    (local $vh f64)
    (local $slip f64)
    (local.set $vh (f64.abs (local.get $v_horiz)))
    (if (i32.or (f64.ge (local.get $mu) (f64.const 0.30)) (f64.le (local.get $vh) (f64.const 4.0)))
      (then (return (f64.const 0.0)))
    )
    (local.set $slip (f64.div (f64.sub (f64.const 0.30) (local.get $mu)) (f64.const 0.30)))
    (call $clamp (f64.add (f64.const 55.0) (f64.mul (f64.mul (local.get $slip) (local.get $vh)) (f64.const 8.5)))
                 (f64.const 55.0) (f64.const 240.0))
  )
)
