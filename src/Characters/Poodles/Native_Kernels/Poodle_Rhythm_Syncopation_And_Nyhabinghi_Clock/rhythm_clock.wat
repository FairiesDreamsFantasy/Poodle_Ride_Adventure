;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (memory (export "mem") 1)

  (func (export "gallop_a_ms") (result f64) (f64.const 400.0))
  (func (export "gallop_aa_ms") (result f64) (f64.const 300.0))
  (func (export "nyhabinghi_slow_ms") (result f64) (f64.const 820.0))
  (func (export "nyhabinghi_vslow_ms") (result f64) (f64.const 1180.0))

  ;; Resolve cadence period (ms); returns 0.0 when stopped or non-crafted
  (func (export "cadence_period_ms") (param $cadence i32) (param $is_crafted i32) (result f64)
    (if (i32.eqz (local.get $is_crafted)) (then (return (f64.const 0.0))))
    (if (i32.eq (local.get $cadence) (i32.const 1)) (then (return (f64.const 1180.0))))
    (if (i32.eq (local.get $cadence) (i32.const 2)) (then (return (f64.const 820.0))))
    (if (i32.eq (local.get $cadence) (i32.const 3)) (then (return (f64.const 400.0))))
    (if (i32.eq (local.get $cadence) (i32.const 4)) (then (return (f64.const 300.0))))
    (f64.const 0.0)
  )

  ;; Resolve 16-unit step index [0..15] from phase [0, 1)
  (func (export "step_unit_16") (param $phase_01 f64) (result i32)
    (i32.and (i32.trunc_f64_u (f64.mul (local.get $phase_01) (f64.const 16.0))) (i32.const 15))
  )

  ;; Check whether unit triggers beat on 1-2-3 gallop (units 0, 4, 9)
  (func (export "is_gallop_pulse_unit") (param $unit i32) (result i32)
    (i32.or (i32.eq (local.get $unit) (i32.const 0))
      (i32.or (i32.eq (local.get $unit) (i32.const 4))
              (i32.eq (local.get $unit) (i32.const 9))))
  )
)
