;; SPDX-License-Identifier: GPL-3.0-or-later
;; storybook_pagination_narration.wat — WebAssembly WCAG contrast & TTS stagger math
(module
  (memory (export "memory") 1)

  ;; WCAG 2.1 contrast ratio given two relative luminances in [0, 1]
  (func (export "wcag_contrast") (param $l1 f64) (param $l2 f64) (result f64)
    (local $hi f64)
    (local $lo f64)
    (local.set $hi (f64.max (local.get $l1) (local.get $l2)))
    (local.set $lo (f64.min (local.get $l1) (local.get $l2)))
    (f64.div (f64.add (local.get $hi) (f64.const 0.05))
             (f64.add (local.get $lo) (f64.const 0.05))))

  ;; Check whether iPadOS 180ms speech stagger window has elapsed
  (func (export "tts_stagger_ready")
    (param $now_ms f64) (param $last_ms f64) (param $min_stagger_ms f64)
    (result i32)
    (f64.ge (f64.sub (local.get $now_ms) (local.get $last_ms)) (local.get $min_stagger_ms)))

  ;; Estimate reading duration in milliseconds from word count and WPM
  (func (export "estimate_read_ms") (param $words f64) (param $wpm f64) (result f64)
    (f64.max (f64.const 250.0)
             (f64.mul (f64.div (local.get $words) (f64.max (f64.const 30.0) (local.get $wpm)))
                      (f64.const 60000.0))))
)
