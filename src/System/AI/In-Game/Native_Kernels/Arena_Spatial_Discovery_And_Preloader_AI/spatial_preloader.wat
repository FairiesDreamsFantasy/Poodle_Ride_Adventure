;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Arena Spatial Discovery & Predictive Preloader AI (WebAssembly Text)
;; Provides Morton Z-order bit-interleaving, AABB distance, predictive lookahead distance,
;; frustum cone alignment, and Jetsam-safe budget admission checks.

(module
  (memory (export "memory") 1)

  ;; Helper: spread 16-bit integer bits into even bit positions of i64
  (func $part1by1 (param $n i32) (result i64)
    (local $x i64)
    (local.set $x (i64.and (i64.extend_i32_u (local.get $n)) (i64.const 0x00000000FFFFFFFF)))
    (local.set $x (i64.and (i64.or (local.get $x) (i64.shl (local.get $x) (i64.const 16))) (i64.const 0x0000FFFF0000FFFF)))
    (local.set $x (i64.and (i64.or (local.get $x) (i64.shl (local.get $x) (i64.const 8)))  (i64.const 0x00FF00FF00FF00FF)))
    (local.set $x (i64.and (i64.or (local.get $x) (i64.shl (local.get $x) (i64.const 4)))  (i64.const 0x0F0F0F0F0F0F0F0F)))
    (local.set $x (i64.and (i64.or (local.get $x) (i64.shl (local.get $x) (i64.const 2)))  (i64.const 0x3333333333333333)))
    (local.set $x (i64.and (i64.or (local.get $x) (i64.shl (local.get $x) (i64.const 1)))  (i64.const 0x5555555555555555)))
    (local.get $x)
  )

  ;; Helper: compact even bit positions of i64 back to i32
  (func $compact1by1 (param $x i64) (result i32)
    (local.set $x (i64.and (local.get $x) (i64.const 0x5555555555555555)))
    (local.set $x (i64.and (i64.or (local.get $x) (i64.shr_u (local.get $x) (i64.const 1)))  (i64.const 0x3333333333333333)))
    (local.set $x (i64.and (i64.or (local.get $x) (i64.shr_u (local.get $x) (i64.const 2)))  (i64.const 0x0F0F0F0F0F0F0F0F)))
    (local.set $x (i64.and (i64.or (local.get $x) (i64.shr_u (local.get $x) (i64.const 4)))  (i64.const 0x00FF00FF00FF00FF)))
    (local.set $x (i64.and (i64.or (local.get $x) (i64.shr_u (local.get $x) (i64.const 8)))  (i64.const 0x0000FFFF0000FFFF)))
    (local.set $x (i64.and (i64.or (local.get $x) (i64.shr_u (local.get $x) (i64.const 16))) (i64.const 0x00000000FFFFFFFF)))
    (i32.wrap_i64 (local.get $x))
  )

  ;; Exported 2D Morton Z-order key encoder
  (func (export "pra_ai_stream_morton_encode") (param $gx i32) (param $gy i32) (result i64)
    (i64.or
      (call $part1by1 (local.get $gx))
      (i64.shl (call $part1by1 (local.get $gy)) (i64.const 1))
    )
  )

  ;; Exported 2D Morton decoder (x component)
  (func (export "pra_ai_stream_morton_decode_x") (param $code i64) (result i32)
    (call $compact1by1 (local.get $code))
  )

  ;; Exported 2D Morton decoder (y component)
  (func (export "pra_ai_stream_morton_decode_y") (param $code i64) (result i32)
    (call $compact1by1 (i64.shr_u (local.get $code) (i64.const 1)))
  )

  ;; Distance from point (px, py) to axis-aligned bounding box [min_x, min_y, max_x, max_y]
  (func $aabb_dist (export "pra_ai_stream_aabb_distance")
    (param $min_x f64) (param $min_y f64) (param $max_x f64) (param $max_y f64)
    (param $px f64) (param $py f64)
    (result f64)
    (local $dx f64)
    (local $dy f64)
    (local.set $dx (f64.const 0.0))
    (local.set $dy (f64.const 0.0))

    (if (f64.lt (local.get $px) (local.get $min_x))
      (then (local.set $dx (f64.sub (local.get $min_x) (local.get $px))))
      (else
        (if (f64.gt (local.get $px) (local.get $max_x))
          (then (local.set $dx (f64.sub (local.get $px) (local.get $max_x))))
        )
      )
    )

    (if (f64.lt (local.get $py) (local.get $min_y))
      (then (local.set $dy (f64.sub (local.get $min_y) (local.get $py))))
      (else
        (if (f64.gt (local.get $py) (local.get $max_y))
          (then (local.set $dy (f64.sub (local.get $py) (local.get $max_y))))
        )
      )
    )

    (f64.sqrt (f64.add (f64.mul (local.get $dx) (local.get $dx))
                       (f64.mul (local.get $dy) (local.get $dy))))
  )

  ;; Rational decay surrogate for exp(-x): 1 / (1 + x + 0.5*x^2) for x >= 0
  (func $decay (param $x f64) (result f64)
    (local $cx f64)
    (local.set $cx (f64.max (f64.const 0.0) (local.get $x)))
    (f64.div
      (f64.const 1.0)
      (f64.add
        (f64.const 1.0)
        (f64.add
          (local.get $cx)
          (f64.mul (f64.const 0.5) (f64.mul (local.get $cx) (local.get $cx)))
        )
      )
    )
  )

  ;; Predictive streaming priority score using velocity lookahead & directional alignment
  (func (export "pra_ai_stream_score_sector")
    (param $min_x f64) (param $min_y f64) (param $max_x f64) (param $max_y f64)
    (param $ox f64) (param $oy f64) (param $vx f64) (param $vy f64)
    (param $fx f64) (param $fy f64) (param $max_view f64) (param $lookahead f64)
    (param $portal_reachable i32) (param $is_pinned i32)
    (result f64)
    (local $d_now f64)
    (local $d_fut f64)
    (local $scale f64)
    (local $cx f64)
    (local $cy f64)
    (local $clen f64)
    (local $heading f64)
    (local $base f64)
    (local $mult f64)

    (local.set $d_now (call $aabb_dist (local.get $min_x) (local.get $min_y) (local.get $max_x) (local.get $max_y) (local.get $ox) (local.get $oy)))
    (local.set $d_fut (call $aabb_dist (local.get $min_x) (local.get $min_y) (local.get $max_x) (local.get $max_y)
      (f64.add (local.get $ox) (f64.mul (local.get $vx) (local.get $lookahead)))
      (f64.add (local.get $oy) (f64.mul (local.get $vy) (local.get $lookahead)))))

    (local.set $scale (f64.max (f64.const 10.0) (local.get $max_view)))
    (local.set $cx (f64.sub (f64.mul (f64.const 0.5) (f64.add (local.get $min_x) (local.get $max_x))) (local.get $ox)))
    (local.set $cy (f64.sub (f64.mul (f64.const 0.5) (f64.add (local.get $min_y) (local.get $max_y))) (local.get $oy)))
    (local.set $clen (f64.sqrt (f64.add (f64.mul (local.get $cx) (local.get $cx)) (f64.mul (local.get $cy) (local.get $cy)))))

    (if (f64.gt (local.get $clen) (f64.const 1e-6))
      (then
        (local.set $heading
          (f64.add (f64.const 0.5)
            (f64.mul (f64.const 0.5)
              (f64.div (f64.add (f64.mul (local.get $cx) (local.get $fx)) (f64.mul (local.get $cy) (local.get $fy))) (local.get $clen)))))
      )
      (else
        (local.set $heading (f64.const 0.5))
      )
    )

    (local.set $base
      (f64.add
        (f64.mul (f64.const 0.45) (call $decay (f64.div (local.get $d_now) (f64.mul (f64.const 0.45) (local.get $scale)))))
        (f64.add
          (f64.mul (f64.const 0.40) (call $decay (f64.div (local.get $d_fut) (f64.mul (f64.const 0.35) (local.get $scale)))))
          (f64.mul (f64.const 0.15) (local.get $heading))
        )
      )
    )

    (local.set $mult (f64.const 100.0))
    (if (local.get $portal_reachable)
      (then (local.set $mult (f64.mul (local.get $mult) (f64.const 1.35))))
    )
    (if (local.get $is_pinned)
      (then (local.set $mult (f64.mul (local.get $mult) (f64.const 2.0))))
    )

    (f64.mul (local.get $base) (local.get $mult))
  )

  ;; Jetsam-safe admission gate: returns 1 if resident + requested <= budget
  (func (export "pra_ai_stream_budget_fits")
    (param $resident i64) (param $requested i64) (param $budget i64) (result i32)
    (i64.le_u (i64.add (local.get $resident) (local.get $requested)) (local.get $budget))
  )
)
