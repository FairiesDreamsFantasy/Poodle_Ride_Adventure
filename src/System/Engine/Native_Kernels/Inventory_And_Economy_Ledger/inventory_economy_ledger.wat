;; SPDX-License-Identifier: GPL-3.0-or-later
;; inventory_economy_ledger.wat — WebAssembly ledger invariant & encumbrance kernels
(module
  (memory (export "memory") 1)

  ;; Double-entry conservation check: balance == start + earned - spent && balance >= 0
  (func (export "ledger_invariant_ok")
    (param $start i64) (param $earned i64) (param $spent i64) (param $balance i64)
    (result i32)
    (i32.and
      (i64.ge_s (local.get $balance) (i64.const 0))
      (i64.eq (local.get $balance) (i64.sub (i64.add (local.get $start) (local.get $earned)) (local.get $spent)))))

  ;; Encumbrance stamina regeneration multiplier
  (func (export "stamina_regen_mult")
    (param $happy f64) (param $total_weight f64) (param $max_weight f64)
    (result f64)
    (local $base f64)
    (local.set $base (f64.add (f64.const 1.0) (f64.mul (f64.const 0.25) (local.get $happy))))
    (if (f64.gt (local.get $total_weight) (local.get $max_weight))
      (then (return (f64.mul (local.get $base) (f64.const 0.65)))))
    (local.get $base))
)
