;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Spatial HRTF & Dynamic Echo Kernel (WebAssembly Text)
;; NaN-proof iPadOS WebKit distance attenuation, Hermite 4-point fractional delay,
;; protected 120/250ms & 150/300ms character echo delay selector, and Doppler clamping.

(module
  (memory (export "memory") 4)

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

  ;; NaN-proof inverse distance attenuation (ref >= 1.0, max <= 100000.0)
  (func $inverse_distance_gain (export "inverse_distance_gain")
    (param $dist f64) (param $ref f64) (param $maxd f64) (param $rolloff f64) (result f64)
    (local $r f64) (local $m f64) (local $k f64) (local $d f64) (local $denom f64)
    (local.set $r (call $clamp_f64 (local.get $ref) (f64.const 1.0) (f64.const 10000.0)))
    (local.set $m (call $clamp_f64 (local.get $maxd) (f64.add (local.get $r) (f64.const 1.0)) (f64.const 100000.0)))
    (local.set $k (call $clamp_f64 (local.get $rolloff) (f64.const 0.0) (f64.const 10.0)))
    (local.set $d (call $clamp_f64 (f64.abs (local.get $dist)) (local.get $r) (local.get $m)))
    (local.set $denom (f64.add (local.get $r) (f64.mul (local.get $k) (f64.sub (local.get $d) (local.get $r)))))
    (if (f64.le (local.get $denom) (f64.const 1.0e-6))
      (then (return (f64.const 1.0)))
    )
    (call $clamp_f64 (f64.div (local.get $r) (local.get $denom)) (f64.const 0.0) (f64.const 1.0))
  )

  ;; Protected primary echo delay (ms): 120ms for Anninne-Amelia (id==1), 150ms for Abigay/Dymond/Abigail
  (func $character_primary_echo_ms (export "character_primary_echo_ms") (param $char_id i32) (result f64)
    (if (i32.eq (local.get $char_id) (i32.const 1))
      (then (return (f64.const 120.0)))
    )
    (f64.const 150.0)
  )

  ;; Protected secondary echo delay (ms): 250ms for Anninne-Amelia (id==1), 300ms for Abigay/Dymond/Abigail
  (func $character_secondary_echo_ms (export "character_secondary_echo_ms") (param $char_id i32) (result f64)
    (if (i32.eq (local.get $char_id) (i32.const 1))
      (then (return (f64.const 250.0)))
    )
    (f64.const 300.0)
  )

  ;; Bounded Doppler frequency ratio from radial velocities along listener-source line
  (func $doppler_ratio (export "doppler_ratio")
    (param $v_src_radial f64) (param $v_dst_radial f64) (result f64)
    (local $vs f64) (local $vd f64) (local $den f64)
    (local.set $vs (call $clamp_f64 (local.get $v_src_radial) (f64.const -80.0) (f64.const 80.0)))
    (local.set $vd (call $clamp_f64 (local.get $v_dst_radial) (f64.const -80.0) (f64.const 80.0)))
    (local.set $den (f64.add (f64.const 343.2) (local.get $vs)))
    (if (f64.lt (local.get $den) (f64.const 40.0))
      (then (local.set $den (f64.const 40.0)))
    )
    (call $clamp_f64
      (f64.div (f64.add (f64.const 343.2) (local.get $vd)) (local.get $den))
      (f64.const 0.5)
      (f64.const 2.0)
    )
  )

  ;; 4-point cubic Hermite interpolation kernel for fractional delay reads
  (func $hermite4 (export "hermite4")
    (param $xm1 f64) (param $x0 f64) (param $x1 f64) (param $x2 f64) (param $frac f64) (result f64)
    (local $c1 f64) (local $c2 f64) (local $c3 f64)
    (local.set $c1 (f64.mul (f64.const 0.5) (f64.sub (local.get $x1) (local.get $xm1))))
    (local.set $c2
      (f64.sub
        (f64.add
          (f64.sub (local.get $xm1) (f64.mul (f64.const 2.5) (local.get $x0)))
          (f64.mul (f64.const 2.0) (local.get $x1))
        )
        (f64.mul (f64.const 0.5) (local.get $x2))
      )
    )
    (local.set $c3
      (f64.add
        (f64.mul (f64.const 0.5) (f64.sub (local.get $x2) (local.get $xm1)))
        (f64.mul (f64.const 1.5) (f64.sub (local.get $x0) (local.get $x1)))
      )
    )
    (f64.add
      (f64.mul
        (f64.add
          (f64.mul
            (f64.add (f64.mul (local.get $c3) (local.get $frac)) (local.get $c2))
            (local.get $frac)
          )
          (local.get $c1)
        )
        (local.get $frac)
      )
      (local.get $x0)
    )
  )
)
