;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (memory (export "mem") 1)

  ;; Resolve bark setting: 0=BOW, 1=Classic_A, 2=Classic_AA, 3=BabylonNoise
  (func (export "resolve_bark_setting")
    (param $mount_id i32) (param $prefers_classic i32) (result i32)
    (if (i32.eq (local.get $mount_id) (i32.const 7))
      (then (return (i32.const 3))))
    (if (i32.or (i32.eq (local.get $mount_id) (i32.const 4))
                (i32.eq (local.get $mount_id) (i32.const 5)))
      (then (return (i32.const 1))))
    (if (i32.eq (local.get $mount_id) (i32.const 6))
      (then (return (i32.const 2))))
    (if (i32.eq (local.get $mount_id) (i32.const 2))
      (then
        (return (i32.select (i32.const 2) (i32.const 0) (i32.ne (local.get $prefers_classic) (i32.const 0))))))
    (i32.select (i32.const 1) (i32.const 0) (i32.ne (local.get $prefers_classic) (i32.const 0)))
  )

  ;; Arrow key UI-lock check: zones 1, 2, 5 navigate UI rather than moving character
  (func (export "is_ui_navigation_zone") (param $zone_id i32) (result i32)
    (if (i32.or (i32.eq (local.get $zone_id) (i32.const 1))
                (i32.or (i32.eq (local.get $zone_id) (i32.const 2))
                        (i32.eq (local.get $zone_id) (i32.const 5))))
      (then (return (i32.const 1))))
    (i32.const 0)
  )

  ;; Wrap focused card index safely for circular menu selection
  (func (export "wrap_card_index") (param $idx i32) (param $delta i32) (param $count i32) (result i32)
    (local $n i32)
    (local $raw i32)
    (if (i32.le_s (local.get $count) (i32.const 0))
      (then (return (i32.const 0))))
    (local.set $n (local.get $count))
    (local.set $raw (i32.rem_s (i32.add (local.get $idx) (local.get $delta)) (local.get $n)))
    (i32.rem_s (i32.add (local.get $raw) (local.get $n)) (local.get $n))
  )
)
