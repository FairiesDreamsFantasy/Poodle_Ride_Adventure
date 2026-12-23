;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Audit quarantine bitmask (0 = clean quarantine)
  (func $audit_babylonian_isolation (export "audit_babylonian_isolation")
    (param $uses_step16 i32) (param $uses_gallop123 i32) (param $uses_elegant_bark i32) (param $uses_crafted_jump i32) (param $dry_nose i32)
    (result i32)
    (i32.or
      (i32.or (local.get $uses_step16) (i32.shl (local.get $uses_gallop123) (i32.const 1)))
      (i32.or
        (i32.shl (local.get $uses_elegant_bark) (i32.const 2))
        (i32.or (i32.shl (local.get $uses_crafted_jump) (i32.const 3)) (i32.shl (local.get $dry_nose) (i32.const 4)))
      )
    )
  )
)
