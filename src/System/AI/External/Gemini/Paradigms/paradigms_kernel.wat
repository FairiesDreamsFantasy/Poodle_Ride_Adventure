;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Paradigms Weighted Blend Kernel: (primary * 3 + secondary) / 4
  (func (export "op") (param $a i32) (param $b i32) (result i32)
    (i32.div_s
      (i32.add (i32.mul (local.get $a) (i32.const 3)) (local.get $b))
      (i32.const 4)))
)
