;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Components/Data Stream Hash Step Kernel: (acc * 33) ^ byte
  (func (export "op") (param $acc i32) (param $b i32) (result i32)
    (i32.xor (i32.mul (local.get $acc) (i32.const 33)) (local.get $b)))
)
