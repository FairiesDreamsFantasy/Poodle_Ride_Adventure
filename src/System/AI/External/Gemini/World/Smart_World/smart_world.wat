;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Smart_World Graph Degree Kernel: 2 * (sectors + portals)
  (func (export "op") (param $s i32) (param $p i32) (result i32)
    (i32.mul (i32.add (local.get $s) (local.get $p)) (i32.const 2)))
)
