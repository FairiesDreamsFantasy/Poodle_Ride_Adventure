;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Arena Midpoint Span Kernel: (w + l) / 2
  (func (export "op") (param $w i32) (param $l i32) (result i32)
    (i32.div_s (i32.add (local.get $w) (local.get $l)) (i32.const 2)))
)
