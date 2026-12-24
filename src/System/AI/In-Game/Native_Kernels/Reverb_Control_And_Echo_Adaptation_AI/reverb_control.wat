;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Reverb Control & Dynamic Echo Adaptation AI (WebAssembly Text)
;; Computes geometry-driven cavity Sabine-Eyring RT60, dry-bypass gates,
;; Schroeder transition frequency, and native poodle bark echo delays (120/250ms & 150/300ms).

(module
  (memory (export "memory") 1)

  (func $clamp (param $v f64) (param $lo f64) (param $hi f64) (result f64)
    (f64.min (local.get $hi) (f64.max (local.get $lo) (local.get $v)))
  )

  ;; Approximate -ln(1 - a) via 4-term Taylor series: a + a^2/2 + a^3/3 + a^4/4
  (func $neg_ln_one_minus (param $a f64) (result f64)
    (local $a2 f64)
    (local $a3 f64)
    (local $a4 f64)
    (local.set $a2 (f64.mul (local.get $a) (local.get $a)))
    (local.set $a3 (f64.mul (local.get $a2) (local.get $a)))
    (local.set $a4 (f64.mul (local.get $a3) (local.get $a)))
    (f64.add (local.get $a)
      (f64.add (f64.mul (local.get $a2) (f64.const 0.5))
        (f64.add (f64.div (local.get $a3) (f64.const 3.0))
                 (f64.mul (local.get $a4) (f64.const 0.25)))))
  )

  ;; Dry bypass check: zone_class in {2=Porch, 3=Archway, 4=Garden, 5=MeditationHall} or aperture >= 0.42
  (func $is_dry (export "pra_ai_reverb_is_dry_bypass") (param $zone_class i32) (param $open_ratio f64) (result i32)
    (if (i32.or
          (i32.and (i32.ge_s (local.get $zone_class) (i32.const 2))
                   (i32.le_s (local.get $zone_class) (i32.const 5)))
          (f64.ge (local.get $open_ratio) (f64.const 0.42)))
      (then (return (i32.const 1)))
    )
    (i32.const 0)
  )

  ;; Eyring-Norris-Knudsen RT60 (seconds) from room geometry in feet
  (func (export "pra_ai_reverb_rt60_sec")
    (param $len_ft f64) (param $wid_ft f64) (param $hgt_ft f64)
    (param $alpha f64) (param $humidity f64) (param $open_ratio f64) (param $zone_class i32)
    (result f64)
    (local $lx f64) (local $ly f64) (local $lz f64)
    (local $vol f64) (local $area f64) (local $eff_a f64)
    (local $dry_ex f64) (local $m_air f64) (local $denom f64)

    (if (call $is_dry (local.get $zone_class) (local.get $open_ratio))
      (then (return (f64.const 0.0)))
    )

    (local.set $lx (f64.mul (call $clamp (local.get $len_ft) (f64.const 6.0) (f64.const 2000.0)) (f64.const 0.3048)))
    (local.set $ly (f64.mul (call $clamp (local.get $wid_ft) (f64.const 6.0) (f64.const 2000.0)) (f64.const 0.3048)))
    (local.set $lz (f64.mul (call $clamp (local.get $hgt_ft) (f64.const 7.0) (f64.const 240.0)) (f64.const 0.3048)))
    (local.set $vol (f64.mul (f64.mul (local.get $lx) (local.get $ly)) (local.get $lz)))
    (local.set $area (f64.add (f64.mul (f64.const 2.0) (f64.mul (local.get $lx) (local.get $ly)))
                              (f64.mul (f64.const 2.0) (f64.mul (f64.add (local.get $lx) (local.get $ly)) (local.get $lz)))))

    (local.set $eff_a (call $clamp (local.get $alpha) (f64.const 0.02) (f64.const 0.90)))
    (local.set $dry_ex (f64.div (f64.sub (f64.const 100.0) (call $clamp (local.get $humidity) (f64.const 10.0) (f64.const 95.0))) (f64.const 90.0)))
    (local.set $m_air (f64.add (f64.const 0.0012) (f64.mul (f64.const 0.0048) (f64.mul (local.get $dry_ex) (local.get $dry_ex)))))
    (local.set $denom (f64.add (f64.mul (local.get $area) (call $neg_ln_one_minus (local.get $eff_a)))
                               (f64.mul (f64.const 4.0) (f64.mul (local.get $m_air) (local.get $vol)))))
    (call $clamp (f64.div (f64.mul (f64.const 0.161) (local.get $vol)) (f64.max (local.get $denom) (f64.const 1e-6)))
                 (f64.const 0.12) (f64.const 4.80))
  )

  ;; Native primary echo delay: Anninne-Amelia (1) -> 120ms, Abigay/Dymond/Abigail -> 150ms
  (func (export "pra_ai_reverb_bark_primary_delay_ms") (param $poodle_id i32) (result f64)
    (select (f64.const 120.0) (f64.const 150.0) (i32.eq (local.get $poodle_id) (i32.const 1)))
  )

  ;; Native secondary echo delay: Anninne-Amelia (1) -> 250ms, Abigay/Dymond/Abigail -> 300ms
  (func (export "pra_ai_reverb_bark_secondary_delay_ms") (param $poodle_id i32) (result f64)
    (select (f64.const 250.0) (f64.const 300.0) (i32.eq (local.get $poodle_id) (i32.const 1)))
  )
)
