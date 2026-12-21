;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Defaults Remaining Budget Kernel: budgetMs - elapsedMs
  (func (export "op") (param $budget i32) (param $elapsed i32) (result i32)
    (i32.sub (local.get $budget) (local.get $elapsed)))
)
