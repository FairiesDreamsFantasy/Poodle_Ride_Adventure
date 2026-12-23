;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Returns 1 (Std A WarmDry), 2 (Std C ColdWet), 0 (Rejected)
  (func $classify_nose (export "classify_nose") (param $id i32) (result i32)
    (if (result i32) (i32.and (i32.ge_s (local.get $id) (i32.const 1)) (i32.le_s (local.get $id) (i32.const 4)))
      (then (i32.const 1))
      (else
        (if (result i32) (i32.eq (local.get $id) (i32.const 5))
          (then (i32.const 2))
          (else (i32.const 0))
        )
      )
    )
  )

  (func $cauchy_water_ior (export "cauchy_water_ior") (param $wl_nm f64) (result f64)
    (local $um f64)
    (local.set $um (f64.mul (local.get $wl_nm) (f64.const 0.001)))
    (f64.add (f64.const 1.3242) (f64.div (f64.const 0.00304) (f64.mul (local.get $um) (local.get $um))))
  )
)
