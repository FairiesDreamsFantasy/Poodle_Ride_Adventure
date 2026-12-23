;; SPDX-License-Identifier: GPL-3.0-or-later
;; Accessibility ARIA Dedup, 8-Way Compass Hysteresis & iPadOS 180ms Speech Stagger (WebAssembly Text)

(module
  (memory (export "memory") 1)

  ;; FNV-1a 64-bit semantic hash over UTF-8 utterance bytes [ptr, ptr+len)
  (func (export "fnv1a64") (param $ptr i32) (param $len i32) (result i64)
    (local $h i64)
    (local $i i32)
    (local.set $h (i64.const -3750763034362895579))
    (local.set $i (i32.const 0))
    (block $done
      (loop $loop
        (br_if $done (i32.ge_u (local.get $i) (local.get $len)))
        (local.set $h
          (i64.mul
            (i64.xor (local.get $h) (i64.load8_u (i32.add (local.get $ptr) (local.get $i))))
            (i64.const 1099511628211)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $loop)))
    (local.get $h))

  ;; Estimate speech duration in ms respecting iPadOS 180ms minimum stagger floor
  (func (export "estimate_speech_ms")
    (param $chars i32) (param $commas i32) (param $stops i32) (param $rate f64)
    (result f64)
    (local $r f64)
    (local $total f64)
    (local.set $r (local.get $rate))
    (if (i32.or (f64.lt (local.get $r) (f64.const 0.4)) (f64.gt (local.get $r) (f64.const 3.0)))
      (then (local.set $r (f64.const 1.0))))
    (local.set $total
      (f64.add
        (f64.div (f64.mul (f64.convert_i32_u (local.get $chars)) (f64.const 62.0)) (local.get $r))
        (f64.div
          (f64.add
            (f64.mul (f64.convert_i32_u (local.get $commas)) (f64.const 160.0))
            (f64.mul (f64.convert_i32_u (local.get $stops)) (f64.const 320.0)))
          (f64.sqrt (local.get $r)))))
    (f64.max (f64.const 180.0) (local.get $total)))

  ;; Map normalized heading [0, 360) to 8-way compass sector [0..7]
  (func (export "heading_to_sector8") (param $deg f64) (result i32)
    (i32.and
      (i32.trunc_f64_u (f64.floor (f64.div (f64.add (local.get $deg) (f64.const 22.5)) (f64.const 45.0))))
      (i32.const 7)))

  ;; Verify WCAG 2.1 contrast ratio from precomputed relative luminances [0..1]
  (func (export "wcag_contrast_ratio") (param $l1 f64) (param $l2 f64) (result f64)
    (f64.div
      (f64.add (f64.max (local.get $l1) (local.get $l2)) (f64.const 0.05))
      (f64.add (f64.min (local.get $l1) (local.get $l2)) (f64.const 0.05))))

  ;; Verify minimum 44x44 px touch target size for portrait accessibility
  (func (export "touch_target_accessible") (param $w f64) (param $h f64) (result i32)
    (i32.and (f64.ge (local.get $w) (f64.const 44.0))
             (f64.ge (local.get $h) (f64.const 44.0))))
)
