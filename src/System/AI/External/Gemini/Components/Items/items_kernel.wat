;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Components/Items Reward Multiplier Kernel: base * multiplier
  (func (export "op") (param $base i32) (param $mult i32) (result i32)
    (i32.mul (local.get $base) (local.get $mult)))
)
