;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Zero-Fallback Rider Guard & Priscilla Isolation Policy Checker

  (func (export "pra_rdr_guard_allow_primary_pov") (param $key i32) (result i32)
    ;; Keys 0..7 = primary Babylon-free; 8 = Philip (uncategorized); 99 = Priscilla (blocked); -1 = Unknown
    (if (result i32)
      (i32.and
        (i32.ge_s (local.get $key) (i32.const 0))
        (i32.le_s (local.get $key) (i32.const 8))
      )
      (then (i32.const 1))
      (else (i32.const 0))
    )
  )

  (func (export "pra_rdr_guard_is_babylonian_quarantined") (param $key i32) (result i32)
    (if (result i32) (i32.eq (local.get $key) (i32.const 99))
      (then (i32.const 1))
      (else (i32.const 0))
    )
  )

  (func (export "pra_rdr_guard_is_uncategorized_preserved") (param $key i32) (result i32)
    (if (result i32) (i32.eq (local.get $key) (i32.const 8))
      (then (i32.const 1))
      (else (i32.const 0))
    )
  )

  (func (export "pra_rdr_guard_fnv1a_step")
    (param $hash i64)
    (param $ascii_byte i32)
    (result i64)
    (local $lc i32)
    (local.set $lc
      (if (result i32)
        (i32.and
          (i32.ge_u (local.get $ascii_byte) (i32.const 65))
          (i32.le_u (local.get $ascii_byte) (i32.const 90))
        )
        (then (i32.add (local.get $ascii_byte) (i32.const 32)))
        (else (local.get $ascii_byte))
      )
    )
    (i64.mul
      (i64.xor (local.get $hash) (i64.extend_i32_u (local.get $lc)))
      (i64.const 1099511628211)
    )
  )
)
