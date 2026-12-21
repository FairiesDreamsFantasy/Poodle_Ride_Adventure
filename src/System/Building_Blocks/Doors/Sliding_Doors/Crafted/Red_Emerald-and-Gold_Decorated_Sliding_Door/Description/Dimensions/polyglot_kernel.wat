;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; src/System/Building_Blocks/Doors/Sliding_Doors/Crafted/Red_Emerald-and-Gold_Decorated_Sliding_Door/Description/Dimensions — Deterministic product kernel: a * b
  (func (export "op") (param $a i32) (param $b i32) (result i32)
    (i32.mul (local.get $a) (local.get $b)))
)
