;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Audio Gain Scaling Kernel: fixed-point gain scaling in Q10 (0..1024)
  (func (export "op") (param $sample i32) (param $gainQ10 i32) (result i32)
    (i32.div_s
      (i32.mul (local.get $sample) (local.get $gainQ10))
      (i32.const 1024)))
)
