;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Tokens: 1..4 crafted (BOW), 5..6 ClassicWhite (no BOW), 7..8 Generic, 0 Unresolved
  (func $allows_bow_default (export "allows_bow_default") (param $token i32) (result i32)
    (i32.and (i32.ge_s (local.get $token) (i32.const 1)) (i32.le_s (local.get $token) (i32.const 4)))
  )

  (func $is_classic_locked (export "is_classic_locked") (param $token i32) (result i32)
    (i32.or (i32.eq (local.get $token) (i32.const 5)) (i32.eq (local.get $token) (i32.const 6)))
  )
)
