;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Resolution Scaling & iPadOS VRAM Cap Kernel (WebAssembly Text)
;; Enforces <= 1200x800 backing surface on iPadOS/iOS and computes RGBA8 VRAM bytes.

(module
  (memory (export "memory") 1)

  ;; Memory map:
  ;; 0x0000 : i32 backing_width
  ;; 0x0004 : i32 backing_height
  ;; 0x0008 : i32 vram_clamped

  (func (export "solve_backing_dims")
    (param $css_w f64) (param $css_h f64)
    (param $dpr f64) (param $is_ipad i32)
    (result i64)
    (local $eff_dpr f64)
    (local $bw f64)
    (local $bh f64)
    (local $scale f64)
    (local $sw f64)
    (local $sh f64)
    (local $iw i32)
    (local $ih i32)
    (local $clamped i32)

    (local.set $clamped (i32.const 0))
    (if (local.get $is_ipad)
      (then (local.set $eff_dpr (f64.const 1.0)))
      (else
        (local.set $eff_dpr (local.get $dpr))
        (if (f64.gt (local.get $eff_dpr) (f64.const 2.0))
          (then (local.set $eff_dpr (f64.const 2.0)))
        )
        (if (f64.lt (local.get $eff_dpr) (f64.const 0.25))
          (then (local.set $eff_dpr (f64.const 1.0)))
        )
      )
    )

    (local.set $bw (f64.mul (local.get $css_w) (local.get $eff_dpr)))
    (local.set $bh (f64.mul (local.get $css_h) (local.get $eff_dpr)))

    (if (local.get $is_ipad)
      (then
        (if (i32.or (f64.gt (local.get $bw) (f64.const 1200.0)) (f64.gt (local.get $bh) (f64.const 800.0)))
          (then
            (local.set $sw (f64.div (f64.const 1200.0) (local.get $bw)))
            (local.set $sh (f64.div (f64.const 800.0) (local.get $bh)))
            (local.set $scale (f64.min (local.get $sw) (local.get $sh)))
            (local.set $bw (f64.mul (local.get $bw) (local.get $scale)))
            (local.set $bh (f64.mul (local.get $bh) (local.get $scale)))
            (local.set $clamped (i32.const 1))
          )
        )
      )
    )

    (local.set $iw (i32.trunc_f64_s (f64.nearest (local.get $bw))))
    (local.set $ih (i32.trunc_f64_s (f64.nearest (local.get $bh))))
    (if (i32.lt_s (local.get $iw) (i32.const 64)) (then (local.set $iw (i32.const 64))))
    (if (i32.lt_s (local.get $ih) (i32.const 64)) (then (local.set $ih (i32.const 64))))

    (i32.store (i32.const 0) (local.get $iw))
    (i32.store (i32.const 4) (local.get $ih))
    (i32.store (i32.const 8) (local.get $clamped))

    (i64.mul
      (i64.mul (i64.extend_i32_u (local.get $iw)) (i64.extend_i32_u (local.get $ih)))
      (i64.const 4)
    )
  )

  (func (export "get_backing_width") (result i32)
    (i32.load (i32.const 0))
  )

  (func (export "get_backing_height") (result i32)
    (i32.load (i32.const 4))
  )
)
