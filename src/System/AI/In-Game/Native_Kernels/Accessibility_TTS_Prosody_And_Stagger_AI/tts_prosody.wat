;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Accessibility TTS Prosody & Stagger AI (WebAssembly Text)
;; Exports iPadOS 180ms speech stagger gate, exponential backoff retry calculation,
;; prosody rate/pitch resolution, and verbosity priority filtering.

(module
  (memory (export "memory") 1)

  (global $state (mut i32) (i32.const 0))
  (global $last_speak_ms (mut f64) (f64.const -1e9))
  (global $cooldown_until_ms (mut f64) (f64.const 0.0))
  (global $min_stagger_ms (mut f64) (f64.const 180.0))
  (global $retry_count (mut i32) (i32.const 0))

  (func $clamp (param $v f64) (param $lo f64) (param $hi f64) (result f64)
    (f64.min (local.get $hi) (f64.max (local.get $lo) (local.get $v)))
  )

  (func (export "pra_ai_tts_init") (param $min_stagger f64)
    (global.set $state (i32.const 0))
    (global.set $last_speak_ms (f64.const -1e9))
    (global.set $cooldown_until_ms (f64.const 0.0))
    (global.set $min_stagger_ms (f64.max (f64.const 180.0) (local.get $min_stagger)))
    (global.set $retry_count (i32.const 0))
  )

  ;; Mood rate lookup: 0=Neutral, 1=Storybook, 2=Navigation, 3=Landmark, 4=Urgent, 5=Celebration
  (func (export "pra_ai_tts_mood_rate") (param $mood i32) (param $user_scale f64) (result f64)
    (local $base f64)
    (local $scale f64)
    (local.set $scale (call $clamp (local.get $user_scale) (f64.const 0.70) (f64.const 1.40)))
    (local.set $base (f64.const 1.0))
    (if (i32.eq (local.get $mood) (i32.const 1)) (then (local.set $base (f64.const 0.92))))
    (if (i32.eq (local.get $mood) (i32.const 2)) (then (local.set $base (f64.const 1.08))))
    (if (i32.eq (local.get $mood) (i32.const 3)) (then (local.set $base (f64.const 0.98))))
    (if (i32.eq (local.get $mood) (i32.const 4)) (then (local.set $base (f64.const 1.18))))
    (if (i32.eq (local.get $mood) (i32.const 5)) (then (local.set $base (f64.const 1.04))))
    (call $clamp (f64.mul (local.get $base) (local.get $scale)) (f64.const 0.75) (f64.const 1.35))
  )

  ;; Estimate utterance duration in ms from word count, clause breaks, sentence breaks, rate
  (func (export "pra_ai_tts_estimate_ms")
    (param $words i32) (param $clauses i32) (param $sentences i32) (param $rate f64) (result f64)
    (local $r f64)
    (local $speech f64)
    (local $pauses f64)
    (local.set $r (call $clamp (local.get $rate) (f64.const 0.50) (f64.const 2.00)))
    (local.set $speech
      (f64.mul (f64.convert_i32_u (local.get $words))
               (f64.div (f64.div (f64.const 60000.0) (f64.const 165.0)) (local.get $r))))
    (local.set $pauses
      (f64.div
        (f64.add
          (f64.mul (f64.convert_i32_u (local.get $clauses)) (f64.const 140.0))
          (f64.mul (f64.convert_i32_u (local.get $sentences)) (f64.const 340.0)))
        (f64.sqrt (local.get $r))))
    (f64.add (local.get $speech) (local.get $pauses))
  )

  ;; Verbosity filter: 0=Concise (prio>=3), 1=Balanced (prio>=2), 2=Detailed (all)
  (func (export "pra_ai_tts_passes_verbosity") (param $verbosity i32) (param $priority i32) (result i32)
    (if (i32.eq (local.get $verbosity) (i32.const 0))
      (then (return (i32.ge_u (local.get $priority) (i32.const 3))))
    )
    (if (i32.eq (local.get $verbosity) (i32.const 1))
      (then (return (i32.ge_u (local.get $priority) (i32.const 2))))
    )
    (i32.const 1)
  )

  (func $can_dispatch (export "pra_ai_tts_can_dispatch") (param $now_ms f64) (param $is_urgent i32) (result i32)
    (if (local.get $is_urgent)
      (then
        (return (f64.ge (f64.sub (local.get $now_ms) (global.get $last_speak_ms))
                        (f64.mul (f64.const 0.5) (global.get $min_stagger_ms))))
      )
    )
    (if (i32.eq (global.get $state) (i32.const 1))
      (then (return (i32.const 0)))
    )
    (if (f64.lt (local.get $now_ms) (global.get $cooldown_until_ms))
      (then (return (i32.const 0)))
    )
    (f64.ge (f64.sub (local.get $now_ms) (global.get $last_speak_ms)) (global.get $min_stagger_ms))
  )

  (func (export "pra_ai_tts_dispatch") (param $now_ms f64) (param $est_ms f64) (param $is_urgent i32) (result f64)
    (local $w1 f64)
    (local $w2 f64)
    (if (i32.eqz (call $can_dispatch (local.get $now_ms) (local.get $is_urgent)))
      (then
        (local.set $w1 (f64.sub (f64.add (global.get $last_speak_ms) (global.get $min_stagger_ms)) (local.get $now_ms)))
        (local.set $w2 (f64.sub (global.get $cooldown_until_ms) (local.get $now_ms)))
        (return (f64.max (f64.max (local.get $w1) (local.get $w2)) (f64.const 1.0)))
      )
    )
    (global.set $state (i32.const 1))
    (global.set $last_speak_ms (local.get $now_ms))
    (global.set $cooldown_until_ms
      (f64.add (local.get $now_ms)
               (f64.add (f64.max (local.get $est_ms) (f64.const 250.0)) (global.get $min_stagger_ms))))
    (global.set $retry_count (i32.const 0))
    (f64.const 0.0)
  )

  (func (export "pra_ai_tts_on_stall") (param $now_ms f64) (result f64)
    (local $backoff f64)
    (if (i32.ge_u (global.get $retry_count) (i32.const 3))
      (then
        (global.set $state (i32.const 0))
        (global.set $retry_count (i32.const 0))
        (global.set $cooldown_until_ms (f64.add (local.get $now_ms) (global.get $min_stagger_ms)))
        (return (f64.const -1.0))
      )
    )
    (local.set $backoff (f64.mul (global.get $min_stagger_ms) (f64.convert_i32_u (i32.shl (i32.const 1) (global.get $retry_count)))))
    (global.set $retry_count (i32.add (global.get $retry_count) (i32.const 1)))
    (global.set $state (i32.const 3))
    (global.set $cooldown_until_ms (f64.add (local.get $now_ms) (local.get $backoff)))
    (local.get $backoff)
  )
)
