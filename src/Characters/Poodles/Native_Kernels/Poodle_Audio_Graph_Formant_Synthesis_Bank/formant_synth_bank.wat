;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (memory (export "mem") 1)

  (func (export "abigay_main_yip_gain") (result f64) (f64.const 0.5125))

  ;; Resolve fundamental frequency F0 by voice profile (0.0 for Babylonian id=6)
  (func (export "resolve_f0_hz") (param $voice_id i32) (result f64)
    (if (i32.eq (local.get $voice_id) (i32.const 6)) (then (return (f64.const 0.0))))
    (if (i32.eq (local.get $voice_id) (i32.const 0)) (then (return (f64.const 360.0))))
    (if (i32.eq (local.get $voice_id) (i32.const 1)) (then (return (f64.const 374.0))))
    (if (i32.eq (local.get $voice_id) (i32.const 2)) (then (return (f64.const 330.0))))
    (if (i32.eq (local.get $voice_id) (i32.const 3)) (then (return (f64.const 385.0))))
    (if (i32.eq (local.get $voice_id) (i32.const 5)) (then (return (f64.const 320.0))))
    (f64.const 345.0)
  )

  ;; Resolve output gain (locks Abigay to 0.5125 and Babylonian to 0.0)
  (func (export "resolve_output_gain") (param $voice_id i32) (result f64)
    (if (i32.eq (local.get $voice_id) (i32.const 6)) (then (return (f64.const 0.0))))
    (if (i32.eq (local.get $voice_id) (i32.const 0)) (then (return (f64.const 0.5125))))
    (if (i32.le_u (local.get $voice_id) (i32.const 3)) (then (return (f64.const 0.500))))
    (if (i32.eq (local.get $voice_id) (i32.const 5)) (then (return (f64.const 0.480))))
    (f64.const 0.485)
  )

  ;; Smooth Rosenberg glottal excitation derivative
  (func (export "glottal_excitation") (param $phase_01 f64) (param $open_quotient f64) (result f64)
    (local $t f64)
    (local $oq f64)
    (local $u f64)
    (local $u2 f64)
    (local.set $t (f64.sub (local.get $phase_01) (f64.floor (local.get $phase_01))))
    (local.set $oq (f64.max (f64.const 0.25) (f64.min (f64.const 0.88) (local.get $open_quotient))))
    (if (f64.ge (local.get $t) (local.get $oq))
      (then (return (f64.const 0.0))))
    (local.set $u (f64.div (local.get $t) (local.get $oq)))
    (local.set $u2 (f64.mul (local.get $u) (local.get $u)))
    (f64.mul
      (f64.sub (f64.mul (f64.const 3.0) (local.get $u2))
               (f64.mul (f64.const 4.0) (f64.mul (local.get $u2) (local.get $u))))
      (f64.sub (f64.const 1.0) (local.get $u)))
  )
)
