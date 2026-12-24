;; SPDX-License-Identifier: GPL-3.0-or-later
;; deterministic_ecs_events.wat — WebAssembly generational handle & bitmask kernels
(module
  (memory (export "memory") 1)

  ;; Pack 16-bit index and 16-bit generation into 32-bit handle
  (func (export "make_handle") (param $idx i32) (param $gen i32) (result i32)
    (i32.or (i32.shl (i32.and (local.get $gen) (i32.const 65535)) (i32.const 16))
            (i32.and (local.get $idx) (i32.const 65535))))

  (func (export "handle_index") (param $h i32) (result i32)
    (i32.and (local.get $h) (i32.const 65535)))

  (func (export "handle_gen") (param $h i32) (result i32)
    (i32.and (i32.shr_u (local.get $h) (i32.const 16)) (i32.const 65535)))

  ;; 64-bit component archetype predicate: (mask & req) == req && (mask & excl) == 0
  (func (export "mask_matches") (param $mask i64) (param $req i64) (param $excl i64) (result i32)
    (i32.and
      (i64.eq (i64.and (local.get $mask) (local.get $req)) (local.get $req))
      (i64.eqz (i64.and (local.get $mask) (local.get $excl)))))
)
