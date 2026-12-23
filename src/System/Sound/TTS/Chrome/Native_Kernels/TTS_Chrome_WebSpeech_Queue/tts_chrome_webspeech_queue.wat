;; SPDX-License-Identifier: GPL-3.0-or-later
;; Chrome SpeechSynthesis queue boundary watchdog preventing long-utterance stall and pitch clamping.
(module
  (func (export "pra_tts_chr_const_primary") (result f64)
    (f64.const 1.0)
  )
  (func (export "pra_tts_chr_const_denom") (result f64)
    (f64.const 1.05)
  )
  (func (export "pra_tts_chr_const_bias") (result f64)
    (f64.const 160.0)
  )
  (func (export "pra_tts_chr_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 1.0)
      )
      (f64.max (f64.const 1.05) (f64.const 1.0))
    )
  )
  (func (export "pra_tts_chr_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 160.0))
      (f64.add (f64.add (f64.abs (f64.const 1.0)) (f64.abs (f64.const 160.0))) (f64.const 1.0))
    )
  )
)
