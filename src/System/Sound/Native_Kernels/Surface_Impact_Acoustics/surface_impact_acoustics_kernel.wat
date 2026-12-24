;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Surface Impact Acoustics Kernel (WebAssembly Text)
;; Deterministic SIMD-friendly scalar kernel for acoustic impedance transmission,
;; Hertzian contact duration, two-phase limb distribution, and modal resonator ticking.

(module
  (memory (export "memory") 2)

  ;; Clamp f64 to [lo, hi] with NaN guard
  (func $clamp_f64 (export "clamp_f64") (param $x f64) (param $lo f64) (param $hi f64) (result f64)
    (if (f64.ne (local.get $x) (local.get $x))
      (then (return (local.get $lo)))
    )
    (if (f64.lt (local.get $x) (local.get $lo))
      (then (return (local.get $lo)))
    )
    (if (f64.gt (local.get $x) (local.get $hi))
      (then (return (local.get $hi)))
    )
    (local.get $x)
  )

  ;; Longitudinal wave velocity c_L = sqrt(E * (1 - nu) / (rho * (1 + nu) * (1 - 2*nu)))
  (func $longitudinal_speed (export "longitudinal_speed")
    (param $rho f64) (param $youngs_pa f64) (param $nu f64) (result f64)
    (local $nu_c f64)
    (local $num f64)
    (local $den f64)
    (local $val f64)
    (if (f64.le (local.get $rho) (f64.const 0.0))
      (then (return (f64.const 343.0)))
    )
    (if (f64.le (local.get $youngs_pa) (f64.const 0.0))
      (then (return (f64.const 343.0)))
    )
    (local.set $nu_c (call $clamp_f64 (local.get $nu) (f64.const 0.0) (f64.const 0.495)))
    (local.set $num (f64.mul (local.get $youngs_pa) (f64.sub (f64.const 1.0) (local.get $nu_c))))
    (local.set $den
      (f64.mul
        (local.get $rho)
        (f64.mul
          (f64.add (f64.const 1.0) (local.get $nu_c))
          (f64.sub (f64.const 1.0) (f64.mul (f64.const 2.0) (local.get $nu_c)))
        )
      )
    )
    (local.set $val (f64.sqrt (f64.div (local.get $num) (local.get $den))))
    (call $clamp_f64 (local.get $val) (f64.const 45.0) (f64.const 6800.0))
  )

  ;; Acoustic impedance transmission T = 4 * Z1 * Z2 / (Z1 + Z2)^2
  (func $impedance_transmission (export "impedance_transmission")
    (param $z1 f64) (param $z2 f64) (result f64)
    (local $sum f64)
    (if (f64.le (local.get $z1) (f64.const 0.0))
      (then (return (f64.const 0.0)))
    )
    (if (f64.le (local.get $z2) (f64.const 0.0))
      (then (return (f64.const 0.0)))
    )
    (local.set $sum (f64.add (local.get $z1) (local.get $z2)))
    (call $clamp_f64
      (f64.div
        (f64.mul (f64.const 4.0) (f64.mul (local.get $z1) (local.get $z2)))
        (f64.mul (local.get $sum) (local.get $sum))
      )
      (f64.const 0.0)
      (f64.const 1.0)
    )
  )

  ;; Effective composite contact modulus E*
  (func $effective_modulus (export "effective_modulus")
    (param $e_surf f64) (param $nu_surf f64) (result f64)
    (local $es f64)
    (local $nus f64)
    (local $inv_e f64)
    (local.set $es (call $clamp_f64 (local.get $e_surf) (f64.const 1.0e5) (f64.const 5.0e11)))
    (local.set $nus (call $clamp_f64 (local.get $nu_surf) (f64.const 0.0) (f64.const 0.495)))
    ;; Paw term: (1 - 0.42^2) / 4.5e7 = 1.830222222222222e-8
    (local.set $inv_e
      (f64.add
        (f64.const 1.830222222222222e-8)
        (f64.div (f64.sub (f64.const 1.0) (f64.mul (local.get $nus) (local.get $nus))) (local.get $es))
      )
    )
    (f64.div (f64.const 1.0) (local.get $inv_e))
  )

  ;; Babylonian character isolation check (class == 3 -> blocked = 1)
  (func $is_babylonian_blocked (export "is_babylonian_blocked") (param $char_class i32) (result i32)
    (i32.eq (local.get $char_class) (i32.const 3))
  )

  ;; Quadruped hindlimb touchdown onset delay (32ms..88ms)
  (func $hindlimb_onset_delay (export "hindlimb_onset_delay") (param $v_horiz f64) (result f64)
    (local $speed_factor f64)
    (local.set $speed_factor
      (call $clamp_f64
        (f64.sub (f64.const 1.0) (f64.div (f64.abs (local.get $v_horiz)) (f64.const 18.0)))
        (f64.const 0.35)
        (f64.const 1.0)
      )
    )
    (call $clamp_f64
      (f64.add (f64.const 0.032) (f64.mul (f64.const 0.056) (local.get $speed_factor)))
      (f64.const 0.032)
      (f64.const 0.088)
    )
  )

  ;; Peak impact force F_peak = (pi * m * v) / (2 * tau)
  (func $peak_impact_force (export "peak_impact_force")
    (param $mass_kg f64) (param $v_vert f64) (param $tau_s f64) (result f64)
    (local $t f64)
    (local.set $t (call $clamp_f64 (local.get $tau_s) (f64.const 0.0015) (f64.const 0.045)))
    (f64.div
      (f64.mul (f64.const 3.141592653589793) (f64.mul (local.get $mass_kg) (f64.abs (local.get $v_vert))))
      (f64.mul (f64.const 2.0) (local.get $t))
    )
  )

  ;; Coulomb micro-skid duration in seconds
  (func $coulomb_skid_duration (export "coulomb_skid_duration")
    (param $v_horiz f64) (param $mu_k f64) (param $wetness f64) (result f64)
    (local $mu_eff f64)
    (local $decel f64)
    (local.set $mu_eff
      (call $clamp_f64
        (f64.mul (local.get $mu_k) (f64.sub (f64.const 1.0) (f64.mul (f64.const 0.38) (local.get $wetness))))
        (f64.const 0.04)
        (f64.const 0.98)
      )
    )
    (local.set $decel (f64.mul (local.get $mu_eff) (f64.const 9.80665)))
    (call $clamp_f64
      (f64.div
        (f64.mul (f64.abs (local.get $v_horiz)) (f64.const 0.28))
        (f64.add (local.get $decel) (f64.const 0.5))
      )
      (f64.const 0.035)
      (f64.const 0.42)
    )
  )

  ;; 2nd-order modal resonator sample tick using linear memory state slot:
  ;; Layout at byte offset $ptr: [a1:f64, a2:f64, b0:f64, y1:f64, y2:f64]
  (func $modal_resonator_tick (export "modal_resonator_tick")
    (param $ptr i32) (param $exc f64) (result f64)
    (local $a1 f64)
    (local $a2 f64)
    (local $b0 f64)
    (local $y1 f64)
    (local $y2 f64)
    (local $y f64)
    (local.set $a1 (f64.load offset=0 (local.get $ptr)))
    (local.set $a2 (f64.load offset=8 (local.get $ptr)))
    (local.set $b0 (f64.load offset=16 (local.get $ptr)))
    (local.set $y1 (f64.load offset=24 (local.get $ptr)))
    (local.set $y2 (f64.load offset=32 (local.get $ptr)))
    (local.set $y
      (f64.sub
        (f64.sub (f64.mul (local.get $b0) (local.get $exc)) (f64.mul (local.get $a1) (local.get $y1)))
        (f64.mul (local.get $a2) (local.get $y2))
      )
    )
    ;; Denormal & NaN sanitizer
    (if (f64.ne (local.get $y) (local.get $y))
      (then (local.set $y (f64.const 0.0)))
    )
    (if (f64.lt (f64.abs (local.get $y)) (f64.const 1.0e-24))
      (then (local.set $y (f64.const 0.0)))
    )
    (f64.store offset=32 (local.get $ptr) (local.get $y1))
    (f64.store offset=24 (local.get $ptr) (local.get $y))
    (local.get $y)
  )
)
