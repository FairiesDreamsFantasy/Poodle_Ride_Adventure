;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (memory (export "mem") 2)

  (func (export "anninne_tap1_ms") (result f64) (f64.const 120.0))
  (func (export "anninne_tap2_ms") (result f64) (f64.const 250.0))
  (func (export "core_tap1_ms") (result f64) (f64.const 150.0))
  (func (export "core_tap2_ms") (result f64) (f64.const 300.0))

  ;; Resolve native primary tap (returns 0.0 if Babylonian bypass id=5)
  (func (export "resolve_tap1_ms") (param $poodle_id i32) (param $temp_c f64) (result f64)
    (local $t_scale f64)
    (if (i32.eq (local.get $poodle_id) (i32.const 5))
      (then (return (f64.const 0.0))))
    (local.set $t_scale
      (f64.div
        (f64.const 1.0)
        (f64.sqrt (f64.div (f64.max (f64.const 220.0) (f64.add (local.get $temp_c) (f64.const 273.15)))
                           (f64.const 293.15)))))
    (f64.mul
      (f64.select (f64.const 120.0) (f64.const 150.0) (i32.eq (local.get $poodle_id) (i32.const 1)))
      (local.get $t_scale))
  )

  ;; Resolve native secondary tap (returns 0.0 if Babylonian bypass id=5)
  (func (export "resolve_tap2_ms") (param $poodle_id i32) (param $temp_c f64) (result f64)
    (local $t_scale f64)
    (if (i32.eq (local.get $poodle_id) (i32.const 5))
      (then (return (f64.const 0.0))))
    (local.set $t_scale
      (f64.div
        (f64.const 1.0)
        (f64.sqrt (f64.div (f64.max (f64.const 220.0) (f64.add (local.get $temp_c) (f64.const 273.15)))
                           (f64.const 293.15)))))
    (f64.mul
      (f64.select (f64.const 250.0) (f64.const 300.0) (i32.eq (local.get $poodle_id) (i32.const 1)))
      (local.get $t_scale))
  )

  ;; Natural log series approximation around (1 - alpha) via 7-term atanh identity for WebAssembly scalar speed
  (func $neg_ln_one_minus (param $a f64) (result f64)
    (local $a2 f64)
    (local $a3 f64)
    (local $a4 f64)
    (local $a5 f64)
    (local $a6 f64)
    (local.set $a2 (f64.mul (local.get $a) (local.get $a)))
    (local.set $a3 (f64.mul (local.get $a2) (local.get $a)))
    (local.set $a4 (f64.mul (local.get $a3) (local.get $a)))
    (local.set $a5 (f64.mul (local.get $a4) (local.get $a)))
    (local.set $a6 (f64.mul (local.get $a5) (local.get $a)))
    (f64.add (local.get $a)
      (f64.add (f64.mul (local.get $a2) (f64.const 0.5))
        (f64.add (f64.div (local.get $a3) (f64.const 3.0))
          (f64.add (f64.mul (local.get $a4) (f64.const 0.25))
            (f64.add (f64.mul (local.get $a5) (f64.const 0.2))
                     (f64.div (local.get $a6) (f64.const 6.0)))))))
  )

  ;; Eyring RT60 computation with room openness toggle
  (func (export "eyring_rt60")
    (param $volume_m3 f64) (param $area_m2 f64) (param $alpha f64)
    (param $openness f64) (param $echo_enabled i32) (result f64)
    (local $clamped_a f64)
    (local $denom f64)
    (local $rt60 f64)
    (if (i32.eqz (local.get $echo_enabled))
      (then (return (f64.const 0.0))))
    (local.set $clamped_a (f64.max (f64.const 0.005) (f64.min (f64.const 0.995) (local.get $alpha))))
    (local.set $denom (f64.mul (local.get $area_m2) (call $neg_ln_one_minus (local.get $clamped_a))))
    (if (f64.le (local.get $denom) (f64.const 1e-9))
      (then (return (f64.const 0.0))))
    (local.set $rt60 (f64.div (f64.mul (f64.const 0.161) (local.get $volume_m3)) (local.get $denom)))
    (f64.mul (local.get $rt60)
             (f64.sub (f64.const 1.0)
                      (f64.mul (f64.const 0.65)
                               (f64.max (f64.const 0.0) (f64.min (f64.const 1.0) (local.get $openness))))))
  )

  ;; Compute primary reflection gain scaled by listener distance and surface absorption
  (func (export "compute_tap1_gain")
    (param $alpha_1k f64) (param $openness f64) (param $dist_m f64) (param $enabled i32) (result f64)
    (local $d f64)
    (local $scale f64)
    (if (i32.eqz (local.get $enabled))
      (then (return (f64.const 0.0))))
    (local.set $d (f64.max (f64.const 0.5) (f64.min (f64.const 60.0) (local.get $dist_m))))
    (local.set $scale (f64.sub (f64.const 1.0) (f64.mul (f64.const 0.55) (local.get $openness))))
    (f64.min (f64.const 0.48)
      (f64.div
        (f64.mul (f64.mul (f64.const 0.34) (f64.sub (f64.const 1.0) (local.get $alpha_1k))) (local.get $scale))
        (f64.add (f64.const 1.0) (f64.mul (f64.const 0.04) (local.get $d)))))
  )
)
