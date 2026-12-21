;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; World Seed Mix Kernel: (world * 33) ^ level
  (func (export "op") (param $world i32) (param $level i32) (result i32)
    (i32.xor (i32.mul (local.get $world) (i32.const 33)) (local.get $level)))
)
