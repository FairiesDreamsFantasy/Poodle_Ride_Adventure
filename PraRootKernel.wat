;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Root 60 FPS milli-frame kernel: (dtMicros * 1000) / budgetMicros
  (func (export "op") (param $dtMicros i32) (param $budgetMicros i32) (result i32)
    (i32.div_s
      (i32.mul (local.get $dtMicros) (i32.const 1000))
      (local.get $budgetMicros)))
)
