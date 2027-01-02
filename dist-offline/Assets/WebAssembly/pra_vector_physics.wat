;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Pixel & Viewport Scalar Multiplication Kernel
  (func (export "op") (param $w i32) (param $h i32) (result i32)
    (i32.mul (local.get $w) (local.get $h)))
)
