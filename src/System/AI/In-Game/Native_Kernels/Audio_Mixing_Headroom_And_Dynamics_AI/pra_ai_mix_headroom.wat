;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Audio Mixing Headroom & Dynamics AI (WebAssembly Text)
;; Soft-knee gain reduction curve, -1 dBFS ceiling clamp, bus ducking dB weights,
;; and Babylonian reverb/echo isolation barrier.

(module
  (memory (export "memory") 1)

  ;; Soft-knee gain reduction in dB (<= 0.0)
  (func (export "pra_ai_mix_soft_knee_gain_db")
    (param $input_db f64)
    (param $threshold_db f64)
    (param $ratio f64)
    (param $knee_width_db f64)
    (result f64)
    (local $safe_ratio f64)
    (local $safe_knee f64)
    (local $overshoot f64)
    (local $term f64)
    (local.set $safe_ratio (f64.max (f64.const 1.0) (local.get $ratio)))
    (local.set $safe_knee (f64.max (f64.const 0.0) (local.get $knee_width_db)))
    (local.set $overshoot (f64.sub (local.get $input_db) (local.get $threshold_db)))

    (if (f64.le (f64.mul (f64.const 2.0) (local.get $overshoot)) (f64.neg (local.get $safe_knee)))
      (then (return (f64.const 0.0)))
    )
    (if (i32.and
          (f64.lt (f64.mul (f64.const 2.0) (f64.abs (local.get $overshoot))) (local.get $safe_knee))
          (f64.gt (local.get $safe_knee) (f64.const 0.000000001)))
      (then
        (local.set $term (f64.add (local.get $overshoot) (f64.mul (f64.const 0.5) (local.get $safe_knee))))
        (return
          (f64.div
            (f64.mul
              (f64.sub (f64.div (f64.const 1.0) (local.get $safe_ratio)) (f64.const 1.0))
              (f64.mul (local.get $term) (local.get $term)))
            (f64.mul (f64.const 2.0) (local.get $safe_knee)))
        )
      )
    )
    (f64.sub
      (f64.add (local.get $threshold_db) (f64.div (local.get $overshoot) (local.get $safe_ratio)))
      (local.get $input_db)
    )
  )

  ;; Hard true-peak ceiling clamp at -1.0 dBFS (~0.8912509381337456 linear)
  (func (export "pra_ai_mix_clamp_ceiling") (param $sample f64) (result f64)
    (f64.min (f64.const 0.8912509381337456)
             (f64.max (f64.const -0.8912509381337456) (local.get $sample)))
  )

  ;; Compute priority ducking attenuation in dB per bus (0=TTS, 1=Vocal, 2=Foley, 3=Reverb, 4=Babylonian)
  (func (export "pra_ai_mix_bus_duck_db")
    (param $bus_id i32)
    (param $tts_act f64)
    (param $voc_act f64)
    (param $fol_act f64)
    (result f64)
    (local $t f64)
    (local $v f64)
    (local $f f64)
    (local.set $t (f64.min (f64.const 1.0) (f64.max (f64.const 0.0) (local.get $tts_act))))
    (local.set $v (f64.min (f64.const 1.0) (f64.max (f64.const 0.0) (local.get $voc_act))))
    (local.set $f (f64.min (f64.const 1.0) (f64.max (f64.const 0.0) (local.get $fol_act))))
    (if (i32.eq (local.get $bus_id) (i32.const 0)) (then (return (f64.const 0.0))))
    (if (i32.eq (local.get $bus_id) (i32.const 1)) (then (return (f64.mul (f64.const -3.0) (local.get $t)))))
    (if (i32.eq (local.get $bus_id) (i32.const 2))
      (then (return (f64.sub (f64.mul (f64.const -7.0) (local.get $t)) (f64.mul (f64.const 2.5) (local.get $v)))))
    )
    (if (i32.eq (local.get $bus_id) (i32.const 3))
      (then
        (return
          (f64.sub
            (f64.sub (f64.mul (f64.const -10.0) (local.get $t)) (f64.mul (f64.const 4.0) (local.get $v)))
            (f64.mul (f64.const 1.5) (local.get $f)))
        )
      )
    )
    (if (i32.eq (local.get $bus_id) (i32.const 4))
      (then (return (f64.sub (f64.mul (f64.const -12.0) (local.get $t)) (f64.mul (f64.const 3.0) (local.get $v)))))
    )
    (f64.const -240.0)
  )

  ;; Babylonian isolation barrier for crafted reverb send
  (func (export "pra_ai_mix_effective_reverb_send")
    (param $is_babylonian i32)
    (param $requested_send f64)
    (result f64)
    (if (i32.ne (local.get $is_babylonian) (i32.const 0))
      (then (return (f64.const 0.0)))
    )
    (f64.min (f64.const 1.0) (f64.max (f64.const 0.0) (local.get $requested_send)))
  )

  ;; Verify crafted petting headroom preserves exact 1.040 / 1.050 scientific gains
  (func (export "pra_ai_mix_petting_gain_nominal") (param $is_abigail i32) (result f64)
    (if (i32.ne (local.get $is_abigail) (i32.const 0))
      (then (return (f64.const 1.050)))
    )
    (f64.const 1.040)
  )
)
