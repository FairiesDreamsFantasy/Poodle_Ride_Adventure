;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Smart_Levels Usable Runway Kernel: length - margin
  (func (export "op") (param $len i32) (param $margin i32) (result i32)
    (i32.sub (local.get $len) (local.get $margin)))
)
