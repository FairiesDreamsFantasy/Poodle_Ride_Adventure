;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Camera Frustum & O(1) Tiled Culling Kernel (WebAssembly Text)

(module
  (memory (export "memory") 1)

  ;; AABB overlap test in world feet
  (func (export "aabb_intersects")
    (param $ax0 f64) (param $ay0 f64) (param $ax1 f64) (param $ay1 f64)
    (param $bx0 f64) (param $by0 f64) (param $bx1 f64) (param $by1 f64)
    (result i32)
    (i32.and
      (i32.and
        (f64.le (local.get $ax0) (local.get $bx1))
        (f64.ge (local.get $ax1) (local.get $bx0))
      )
      (i32.and
        (f64.le (local.get $ay0) (local.get $by1))
        (f64.ge (local.get $ay1) (local.get $by0))
      )
    )
  )

  ;; Circle-vs-AABB frustum visibility test
  (func (export "circle_in_aabb")
    (param $min_x f64) (param $min_y f64) (param $max_x f64) (param $max_y f64)
    (param $cx f64) (param $cy f64) (param $radius f64)
    (result i32)
    (local $px f64)
    (local $py f64)
    (local $dx f64)
    (local $dy f64)

    (local.set $px (f64.min (local.get $max_x) (f64.max (local.get $min_x) (local.get $cx))))
    (local.set $py (f64.min (local.get $max_y) (f64.max (local.get $min_y) (local.get $cy))))
    (local.set $dx (f64.sub (local.get $cx) (local.get $px)))
    (local.set $dy (f64.sub (local.get $cy) (local.get $py)))
    (f64.le
      (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
      (f64.mul (local.get $radius) (local.get $radius))
    )
  )

  ;; Computes O(1) visible tile count along 1D span
  (func (export "visible_tile_span_count")
    (param $min_ft f64) (param $max_ft f64) (param $tile_ft f64)
    (param $world_min i32) (param $world_max i32)
    (result i32)
    (local $t0 i32)
    (local $t1 i32)
    (local.set $t0 (i32.trunc_f64_s (f64.floor (f64.div (local.get $min_ft) (local.get $tile_ft)))))
    (local.set $t1 (i32.trunc_f64_s (f64.floor (f64.div (local.get $max_ft) (local.get $tile_ft)))))
    (if (i32.lt_s (local.get $t0) (local.get $world_min))
      (then (local.set $t0 (local.get $world_min)))
    )
    (if (i32.gt_s (local.get $t1) (local.get $world_max))
      (then (local.set $t1 (local.get $world_max)))
    )
    (if (i32.lt_s (local.get $t1) (local.get $t0))
      (then (return (i32.const 0)))
    )
    (i32.add (i32.sub (local.get $t1) (local.get $t0)) (i32.const 1))
  )

  ;; Portrait camera zoom solver
  (func (export "portrait_camera_zoom")
    (param $base_zoom f64) (param $vp_w f64) (param $vp_h f64) (param $retro_upper i32)
    (result f64)
    (local $min_dim f64)
    (local $factor f64)
    (local $zoom f64)
    (local.set $min_dim (f64.min (f64.max (f64.const 64.0) (local.get $vp_w)) (f64.max (f64.const 64.0) (local.get $vp_h))))
    (local.set $factor (select (f64.const 0.92) (f64.const 1.05) (local.get $retro_upper)))
    (local.set $zoom (f64.mul (f64.mul (local.get $base_zoom) (f64.div (local.get $min_dim) (f64.const 720.0))) (local.get $factor)))
    (f64.min (f64.const 48.0) (f64.max (f64.const 6.0) (local.get $zoom)))
  )
)
