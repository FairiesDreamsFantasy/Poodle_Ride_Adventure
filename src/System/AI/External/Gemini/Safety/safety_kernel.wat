;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Safety DJB2-XOR Step Kernel: (h * 33) ^ ch
  (func (export "op") (param $h i32) (param $ch i32) (result i32)
    (i32.xor (i32.mul (local.get $h) (i32.const 33)) (local.get $ch)))
)
