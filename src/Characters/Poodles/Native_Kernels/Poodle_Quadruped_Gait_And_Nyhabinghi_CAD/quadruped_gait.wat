;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (func $step_unit_16 (export "step_unit_16") (param $phase_norm f64) (result i32)
    (i32.and
      (i32.trunc_f64_s (f64.floor (f64.mul (local.get $phase_norm) (f64.const 16.0))))
      (i32.const 15)
    )
  )

  (func $period_ms (export "period_ms") (param $is_aa i32) (param $regime i32) (result f64)
    (if (result f64) (i32.eq (local.get $regime) (i32.const 3))
      (then (if (result f64) (local.get $is_aa) (then (f64.const 300.0)) (else (f64.const 400.0))))
      (else
        (if (result f64) (i32.eq (local.get $regime) (i32.const 2))
          (then (f64.const 820.0))
          (else
            (if (result f64) (i32.eq (local.get $regime) (i32.const 1))
              (then (f64.const 1180.0))
              (else (f64.const 1600.0))
            )
          )
        )
      )
    )
  )
)
