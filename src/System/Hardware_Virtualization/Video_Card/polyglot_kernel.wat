;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; src/System/Hardware_Virtualization/Video_Card — 60 FPS milli-frame step kernel: (dtMicros * 1000) / budgetMicros
  (func (export "op") (param $a i32) (param $b i32) (result i32)
    (i32.div_s (i32.mul (local.get $a) (i32.const 1000)) (local.get $b)))
)
