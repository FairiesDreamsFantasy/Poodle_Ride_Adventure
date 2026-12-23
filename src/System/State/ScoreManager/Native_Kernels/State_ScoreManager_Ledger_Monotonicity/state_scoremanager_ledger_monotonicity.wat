;; SPDX-License-Identifier: GPL-3.0-or-later
;; Overflow-safe cumulative score accounting and multiplier combo decay window.
(module
  (func (export "pra_stt_scr_const_primary") (result f64)
    (f64.const 100.0)
  )
  (func (export "pra_stt_scr_const_denom") (result f64)
    (f64.const 1.25)
  )
  (func (export "pra_stt_scr_const_bias") (result f64)
    (f64.const 10.0)
  )
  (func (export "pra_stt_scr_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 100.0)
      )
      (f64.max (f64.const 1.25) (f64.const 1.0))
    )
  )
  (func (export "pra_stt_scr_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 10.0))
      (f64.add (f64.add (f64.abs (f64.const 100.0)) (f64.abs (f64.const 10.0))) (f64.const 1.0))
    )
  )
)
