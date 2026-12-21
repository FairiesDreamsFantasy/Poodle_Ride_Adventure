;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Components/Characters Proximity Squared Kernel: dx*dx + dy*dy
  (func (export "op") (param $dx i32) (param $dy i32) (result i32)
    (i32.add (i32.mul (local.get $dx) (local.get $dx)) (i32.mul (local.get $dy) (local.get $dy))))
)
