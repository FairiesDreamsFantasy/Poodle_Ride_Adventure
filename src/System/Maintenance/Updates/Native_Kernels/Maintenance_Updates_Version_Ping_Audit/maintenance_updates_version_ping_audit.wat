;; SPDX-License-Identifier: GPL-3.0-or-later
;; Semantic version monotonicity check, offline ping validator, and checksum drift telemetry.
(module
  (func (export "pra_mnt_upd_const_primary") (result f64)
    (f64.const 9.98)
  )
  (func (export "pra_mnt_upd_const_denom") (result f64)
    (f64.const 2.5)
  )
  (func (export "pra_mnt_upd_const_bias") (result f64)
    (f64.const 12.0)
  )
  (func (export "pra_mnt_upd_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 9.98)
      )
      (f64.max (f64.const 2.5) (f64.const 1.0))
    )
  )
  (func (export "pra_mnt_upd_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 12.0))
      (f64.add (f64.add (f64.abs (f64.const 9.98)) (f64.abs (f64.const 12.0))) (f64.const 1.0))
    )
  )
)
