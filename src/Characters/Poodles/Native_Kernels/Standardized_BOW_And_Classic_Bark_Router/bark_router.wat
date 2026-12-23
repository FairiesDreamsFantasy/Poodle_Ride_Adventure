;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; 1 = BOW_STANDARD, 2 = CLASSIC_A, 3 = CLASSIC_AA, 4 = BABYLONIAN_ISOLATED, 0 = REJECTED
  (func $resolve_bark_path (export "resolve_bark_path") (param $char_id i32) (param $prefer_classic i32) (result i32)
    (if (result i32) (i32.or (i32.eq (local.get $char_id) (i32.const 1)) (i32.eq (local.get $char_id) (i32.const 2)))
      (then (if (result i32) (local.get $prefer_classic) (then (i32.const 2)) (else (i32.const 1))))
      (else
        (if (result i32) (i32.or (i32.eq (local.get $char_id) (i32.const 3)) (i32.eq (local.get $char_id) (i32.const 4)))
          (then (if (result i32) (local.get $prefer_classic) (then (i32.const 3)) (else (i32.const 1))))
          (else
            (if (result i32) (i32.eq (local.get $char_id) (i32.const 5))
              (then (i32.const 2))
              (else
                (if (result i32) (i32.eq (local.get $char_id) (i32.const 6))
                  (then (i32.const 3))
                  (else
                    (if (result i32) (i32.or (i32.eq (local.get $char_id) (i32.const 7)) (i32.eq (local.get $char_id) (i32.const 8)))
                      (then (i32.const 4))
                      (else (i32.const 0))
                    )
                  )
                )
              )
            )
          )
        )
      )
    )
  )
)
