;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Components Master Matrix Kernel: submodules * sectors
  (func (export "op") (param $sub i32) (param $sec i32) (result i32)
    (i32.mul (local.get $sub) (local.get $sec)))
)
