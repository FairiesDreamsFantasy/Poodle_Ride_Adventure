;; SPDX-License-Identifier: GPL-3.0-or-later
;; Quest Milestone DAG & World Warp Graph Kernel (WebAssembly Text)

(module
  ;; Official Level 0 starting area is always Rasta-Manor Foyer (0)
  (func (export "official_start_area") (result i32)
    (i32.const 0))

  ;; Return 12-bit adjacency bitmask for canonical world area id [0..11]
  (func (export "adjacency_mask") (param $area i32) (result i32)
    (if (i32.eq (local.get $area) (i32.const 0))  (then (return (i32.const 62))))   ;; 1|2|3|4|5
    (if (i32.eq (local.get $area) (i32.const 1))  (then (return (i32.const 1))))    ;; 0
    (if (i32.eq (local.get $area) (i32.const 2))  (then (return (i32.const 129))))  ;; 0|7
    (if (i32.eq (local.get $area) (i32.const 3))  (then (return (i32.const 2049)))) ;; 0|11
    (if (i32.eq (local.get $area) (i32.const 4))  (then (return (i32.const 257))))  ;; 0|8
    (if (i32.eq (local.get $area) (i32.const 5))  (then (return (i32.const 193))))  ;; 0|6|7
    (if (i32.eq (local.get $area) (i32.const 6))  (then (return (i32.const 160))))  ;; 5|7
    (if (i32.eq (local.get $area) (i32.const 7))  (then (return (i32.const 100))))  ;; 2|5|6
    (if (i32.eq (local.get $area) (i32.const 8))  (then (return (i32.const 528))))  ;; 4|9
    (if (i32.eq (local.get $area) (i32.const 9))  (then (return (i32.const 1280)))) ;; 8|10
    (if (i32.eq (local.get $area) (i32.const 10)) (then (return (i32.const 768))))  ;; 8|9
    (if (i32.eq (local.get $area) (i32.const 11)) (then (return (i32.const 8))))    ;; 3
    (i32.const 0))

  ;; Check whether a directed warp edge exists between from_area and to_area
  (func (export "edge_exists") (param $from i32) (param $to i32) (result i32)
    (if (i32.or (i32.ge_u (local.get $from) (i32.const 12))
                (i32.ge_u (local.get $to) (i32.const 12)))
      (then (return (i32.const 0))))
    (i32.ne
      (i32.and
        (call 1 (local.get $from))
        (i32.shl (i32.const 1) (local.get $to)))
      (i32.const 0)))

  ;; Story Book poodle transition rule:
  ;; Returns resulting active_poodle_id given (prev_area, target_area, active_poodle, saved_return_poodle, auto_switched)
  (func (export "resolve_storybook_poodle")
    (param $prev i32)
    (param $target i32)
    (param $active i32)
    (param $saved i32)
    (param $auto_switched i32)
    (result i32)
    ;; Decision Zone (9) preserves active poodle
    (if (i32.eq (local.get $target) (i32.const 9))
      (then (return (local.get $active))))
    ;; Decision Zone (9) -> Story Book Course (10) auto-switches to Dymond (2)
    (if (i32.and (i32.eq (local.get $prev) (i32.const 9))
                 (i32.eq (local.get $target) (i32.const 10)))
      (then (return (i32.const 2))))
    ;; Story Book (9 or 10) -> Wanda's Warp House (8) restores saved poodle if auto-switched
    (if (i32.and
          (i32.or (i32.eq (local.get $prev) (i32.const 9))
                  (i32.eq (local.get $prev) (i32.const 10)))
          (i32.eq (local.get $target) (i32.const 8)))
      (then
        (if (i32.ne (local.get $auto_switched) (i32.const 0))
          (then (return (local.get $saved))))))
    (local.get $active))

  ;; Check milestone unlockability in 64-bit DAG bitmask
  (func (export "milestone_can_unlock")
    (param $completed i64) (param $bit i32) (param $required i64) (result i32)
    (local $self i64)
    (if (i32.ge_u (local.get $bit) (i32.const 64))
      (then (return (i32.const 0))))
    (local.set $self (i64.shl (i64.const 1) (i64.extend_i32_u (local.get $bit))))
    (if (i64.ne (i64.and (local.get $completed) (local.get $self)) (i64.const 0))
      (then (return (i32.const 0))))
    (i64.eq (i64.and (local.get $completed) (local.get $required)) (local.get $required)))
)
