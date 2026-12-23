;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Audio Ring Buffer & Prosody Kernel (WebAssembly Text)
;; Lock-free power-of-two ring index math, FNV-1a 64-bit TTS deduplication hash,
;; and iPadOS AVSpeechSynthesizer stagger gate evaluator.

(module
  (memory (export "memory") 2)

  ;; Available readable frames in a 4096-frame power-of-two ring buffer
  (func $ring_available_read (export "ring_available_read")
    (param $write_idx i32) (param $read_idx i32) (result i32)
    (i32.sub (local.get $write_idx) (local.get $read_idx))
  )

  ;; Available writable frames in a 4096-frame power-of-two ring buffer
  (func $ring_available_write (export "ring_available_write")
    (param $write_idx i32) (param $read_idx i32) (result i32)
    (i32.sub (i32.const 4096) (i32.sub (local.get $write_idx) (local.get $read_idx)))
  )

  ;; Power-of-two slot mask (index & 4095)
  (func $ring_slot_mask (export "ring_slot_mask") (param $idx i32) (result i32)
    (i32.and (local.get $idx) (i32.const 4095))
  )

  ;; FNV-1a 64-bit hash over UTF-8 bytes in linear memory [$ptr .. $ptr + $len)
  (func $fnv1a_64 (export "fnv1a_64") (param $ptr i32) (param $len i32) (result i64)
    (local $h i64)
    (local $i i32)
    (local $byte i64)
    (local.set $h (i64.const -3750763034362895579)) ;; 14695981039346656037ULL
    (local.set $i (i32.const 0))
    (block $break
      (loop $loop
        (br_if $break (i32.ge_u (local.get $i) (local.get $len)))
        (local.set $byte (i64.extend_i32_u (i32.load8_u (i32.add (local.get $ptr) (local.get $i)))))
        (local.set $h (i64.xor (local.get $h) (local.get $byte)))
        (local.set $h (i64.mul (local.get $h) (i64.const 1099511628211)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $loop)
      )
    )
    (local.get $h)
  )

  ;; iPadOS AVSpeechSynthesizer stagger gate: returns 1 if safe to dispatch
  (func $tts_stagger_ready (export "tts_stagger_ready")
    (param $now_ms f64) (param $last_dispatch_ms f64) (param $ipados_mode i32) (result i32)
    (local $min_gap f64)
    (local.set $min_gap
      (if (result f64) (i32.ne (local.get $ipados_mode) (i32.const 0))
        (then (f64.const 180.0))
        (else (f64.const 45.0))
      )
    )
    (f64.ge (f64.sub (local.get $now_ms) (local.get $last_dispatch_ms)) (local.get $min_gap))
  )

  ;; Formant 2-pole resonator tick: [a1, a2, b0, y1, y2] at $ptr
  (func $formant_resonator_tick (export "formant_resonator_tick")
    (param $ptr i32) (param $exc f64) (result f64)
    (local $a1 f64) (local $a2 f64) (local $b0 f64) (local $y1 f64) (local $y2 f64) (local $y f64)
    (local.set $a1 (f64.load offset=0 (local.get $ptr)))
    (local.set $a2 (f64.load offset=8 (local.get $ptr)))
    (local.set $b0 (f64.load offset=16 (local.get $ptr)))
    (local.set $y1 (f64.load offset=24 (local.get $ptr)))
    (local.set $y2 (f64.load offset=32 (local.get $ptr)))
    (local.set $y
      (f64.sub
        (f64.sub (f64.mul (local.get $b0) (local.get $exc)) (f64.mul (local.get $a1) (local.get $y1)))
        (f64.mul (local.get $a2) (local.get $y2))
      )
    )
    (if (f64.lt (f64.abs (local.get $y)) (f64.const 1.0e-24))
      (then (local.set $y (f64.const 0.0)))
    )
    (f64.store offset=32 (local.get $ptr) (local.get $y1))
    (f64.store offset=24 (local.get $ptr) (local.get $y))
    (local.get $y)
  )
)
