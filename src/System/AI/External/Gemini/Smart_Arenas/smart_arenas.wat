;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Smart_Arenas Perimeter Calculation Kernel: 2 * (width + length)
  (func (export "op") (param $width i32) (param $length i32) (result i32)
    (i32.mul
      (i32.add (local.get $width) (local.get $length))
      (i32.const 2)))
)
