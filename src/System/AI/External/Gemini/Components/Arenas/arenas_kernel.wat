;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Components/Arenas Tile Grid Count Kernel: cols * rows
  (func (export "op") (param $cols i32) (param $rows i32) (result i32)
    (i32.mul (local.get $cols) (local.get $rows)))
)
