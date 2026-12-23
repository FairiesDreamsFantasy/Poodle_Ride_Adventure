;; SPDX-License-Identifier: GPL-3.0-or-later
;; Gecko speechd utterance inter-sentence pause timing and voice-selection fallback elimination.
(module
  (func (export "pra_tts_ffx_const_primary") (result f64)
    (f64.const 1.0)
  )
  (func (export "pra_tts_ffx_const_denom") (result f64)
    (f64.const 1.0)
  )
  (func (export "pra_tts_ffx_const_bias") (result f64)
    (f64.const 180.0)
  )
  (func (export "pra_tts_ffx_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 1.0)
      )
      (f64.max (f64.const 1.0) (f64.const 1.0))
    )
  )
  (func (export "pra_tts_ffx_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 180.0))
      (f64.add (f64.add (f64.abs (f64.const 1.0)) (f64.abs (f64.const 180.0))) (f64.const 1.0))
    )
  )
)
