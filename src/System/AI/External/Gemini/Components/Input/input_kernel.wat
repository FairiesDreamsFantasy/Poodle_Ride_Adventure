;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Components/Input Heading Midpoint Kernel: (degA + degB) / 2
  (func (export "op") (param $a i32) (param $b i32) (result i32)
    (i32.div_s (i32.add (local.get $a) (local.get $b)) (i32.const 2)))
)
