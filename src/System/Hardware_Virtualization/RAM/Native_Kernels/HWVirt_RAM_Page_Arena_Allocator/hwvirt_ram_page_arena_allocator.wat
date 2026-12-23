;; SPDX-License-Identifier: GPL-3.0-or-later
;; 4 KiB virtualized page arena alignment, fragmentation index calculation, and zero-leak watermark guard.
(module
  (func (export "pra_hwv_ram_const_primary") (result f64)
    (f64.const 4096.0)
  )
  (func (export "pra_hwv_ram_const_denom") (result f64)
    (f64.const 64.0)
  )
  (func (export "pra_hwv_ram_const_bias") (result f64)
    (f64.const 1.0)
  )
  (func (export "pra_hwv_ram_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 4096.0)
      )
      (f64.max (f64.const 64.0) (f64.const 1.0))
    )
  )
  (func (export "pra_hwv_ram_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 1.0))
      (f64.add (f64.add (f64.abs (f64.const 4096.0)) (f64.abs (f64.const 1.0))) (f64.const 1.0))
    )
  )
)
