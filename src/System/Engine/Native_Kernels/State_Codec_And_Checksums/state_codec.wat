;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — CRC32C, FNV-1a & ZigZag Codec Kernel (WebAssembly Text)

(module
  (memory (export "memory") 1)

  (func $crc32c (export "crc32c") (param $ptr i32) (param $len i32) (result i32)
    (local $crc i32) (local $i i32) (local $b i32) (local $mask i32)
    (local.set $crc (i32.const -1))
    (local.set $i (i32.const 0))
    (block $done
      (loop $byte_loop
        (br_if $done (i32.ge_u (local.get $i) (local.get $len)))
        (local.set $crc (i32.xor (local.get $crc) (i32.load8_u (i32.add (local.get $ptr) (local.get $i)))))
        (local.set $b (i32.const 0))
        (block $bdone
          (loop $bit_loop
            (br_if $bdone (i32.ge_u (local.get $b) (i32.const 8)))
            (local.set $mask (i32.sub (i32.const 0) (i32.and (local.get $crc) (i32.const 1))))
            (local.set $crc (i32.xor (i32.shr_u (local.get $crc) (i32.const 1))
                                     (i32.and (i32.const -2097792136) (local.get $mask))))
            (local.set $b (i32.add (local.get $b) (i32.const 1)))
            (br $bit_loop)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $byte_loop)))
    (i32.xor (local.get $crc) (i32.const -1))
  )

  (func $zigzag_encode (export "zigzag_encode") (param $v i64) (result i64)
    (i64.xor (i64.shl (local.get $v) (i64.const 1)) (i64.shr_s (local.get $v) (i64.const 63))))

  (func $zigzag_decode (export "zigzag_decode") (param $u i64) (result i64)
    (i64.xor (i64.shr_u (local.get $u) (i64.const 1))
             (i64.sub (i64.const 0) (i64.and (local.get $u) (i64.const 1)))))
)
