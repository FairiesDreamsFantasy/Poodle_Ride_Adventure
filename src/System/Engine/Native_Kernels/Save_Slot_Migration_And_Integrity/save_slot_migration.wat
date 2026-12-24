;; SPDX-License-Identifier: GPL-3.0-or-later
;; Save Slot Migration & CRC-32C Integrity Kernel (WebAssembly Text)

(module
  (memory (export "memory") 1)

  ;; Castagnoli CRC-32C (0x82F63B78) over linear memory [ptr, ptr + len)
  (func (export "crc32c") (param $ptr i32) (param $len i32) (result i32)
    (local $crc i32)
    (local $i i32)
    (local $b i32)
    (local $mask i32)
    (local.set $crc (i32.const -1))
    (local.set $i (i32.const 0))
    (block $done
      (loop $byte_loop
        (br_if $done (i32.ge_u (local.get $i) (local.get $len)))
        (local.set $crc
          (i32.xor
            (local.get $crc)
            (i32.load8_u (i32.add (local.get $ptr) (local.get $i)))))
        (local.set $b (i32.const 0))
        (block $bit_done
          (loop $bit_loop
            (br_if $bit_done (i32.ge_u (local.get $b) (i32.const 8)))
            (local.set $mask
              (i32.sub (i32.const 0) (i32.and (local.get $crc) (i32.const 1))))
            (local.set $crc
              (i32.xor
                (i32.shr_u (local.get $crc) (i32.const 1))
                (i32.and (i32.const -2097792136) (local.get $mask))))
            (local.set $b (i32.add (local.get $b) (i32.const 1)))
            (br $bit_loop)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $byte_loop)))
    (i32.xor (local.get $crc) (i32.const -1)))

  ;; Validate poodle ID in [0..6]
  (func (export "is_valid_poodle_id") (param $id i32) (result i32)
    (i32.le_u (local.get $id) (i32.const 6)))

  ;; Resolve bark route:
  ;; 0 = BowCrafted, 1 = ClassicA, 2 = ClassicAA, 3 = BabylonianIsolated
  (func (export "resolve_bark_route") (param $poodle_id i32) (param $prefer_classic i32) (result i32)
    (if (i32.le_u (local.get $poodle_id) (i32.const 3))
      (then
        (if (i32.ne (local.get $prefer_classic) (i32.const 0))
          (then (return (i32.const 1)))
          (else (return (i32.const 0))))))
    (if (i32.eq (local.get $poodle_id) (i32.const 4))
      (then (return (i32.const 1))))
    (if (i32.eq (local.get $poodle_id) (i32.const 5))
      (then (return (i32.const 2))))
    (if (i32.eq (local.get $poodle_id) (i32.const 6))
      (then (return (i32.const 3))))
    (i32.const 1))

  ;; Select active ping-pong slot: returns 0 (Slot A), 1 (Slot B), or -1 (none)
  (func (export "select_ping_pong_slot")
    (param $a_valid i32) (param $a_rev i32) (param $b_valid i32) (param $b_rev i32)
    (result i32)
    (if (i32.and (local.get $a_valid) (local.get $b_valid))
      (then
        (if (i32.gt_u (local.get $b_rev) (local.get $a_rev))
          (then (return (i32.const 1)))
          (else (return (i32.const 0))))))
    (if (local.get $a_valid)
      (then (return (i32.const 0))))
    (if (local.get $b_valid)
      (then (return (i32.const 1))))
    (i32.const -1))

  ;; Ensure Level 0 Rasta-Manor unlock bit (bit 0) and active area bit are set
  (func (export "ensure_level0_unlock_mask") (param $mask i64) (param $area_id i32) (result i64)
    (local $out i64)
    (local.set $out (i64.or (local.get $mask) (i64.const 1)))
    (if (i32.lt_u (local.get $area_id) (i32.const 64))
      (then
        (local.set $out
          (i64.or
            (local.get $out)
            (i64.shl (i64.const 1) (i64.extend_i32_u (local.get $area_id)))))))
    (local.get $out))
)
