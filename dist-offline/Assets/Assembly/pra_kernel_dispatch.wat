;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Flat Assembly Dispatch Kernel: 60 FPS sub-frame step multiplier
  (func (export "op") (param $a i32) (param $b i32) (result i32)
    (i32.add (i32.mul (local.get $a) (i32.const 60)) (local.get $b)))
)
