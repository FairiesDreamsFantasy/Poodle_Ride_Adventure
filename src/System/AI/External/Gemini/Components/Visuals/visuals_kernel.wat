;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Components/Visuals Canvas Pixel Count Kernel: widthPx * heightPx
  (func (export "op") (param $w i32) (param $h i32) (result i32)
    (i32.mul (local.get $w) (local.get $h)))
)
