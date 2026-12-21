;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; src/System/Building_Blocks/Doors/Sliding_Doors/Crafted/Red_Emerald-and-Gold_Decorated_Sliding_Door/Sound/Synthesizer — Q10 Audio DSP Gain Kernel: (sample * gainQ10) / 1024
  (func (export "op") (param $a i32) (param $b i32) (result i32)
    (i32.div_s (i32.mul (local.get $a) (local.get $b)) (i32.const 1024)))
)
