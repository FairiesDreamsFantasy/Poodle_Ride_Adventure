;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; src/System/Sound/BGM/Instrument_Sample/Piano/Short/Generic/Notes — Q10 Audio DSP Gain Kernel: (sample * gainQ10) / 1024
  (func (export "op") (param $a i32) (param $b i32) (result i32)
    (i32.div_s (i32.mul (local.get $a) (local.get $b)) (i32.const 1024)))
)
