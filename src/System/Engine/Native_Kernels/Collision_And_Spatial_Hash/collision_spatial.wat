;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Collision & Spatial Hash Kernel (WebAssembly Text)

(module
  (memory (export "memory") 1)
  ;; Contact output struct at offset 0: [mtvX (0), mtvY (8), penetration (16)]

  (func $clamp (param $v f64) (param $lo f64) (param $hi f64) (result f64)
    (f64.max (local.get $lo) (f64.min (local.get $hi) (local.get $v)))
  )

  (func $hash_cell (export "hash_cell") (param $gx i32) (param $gy i32) (result i32)
    (i32.and
      (i32.xor
        (i32.mul (local.get $gx) (i32.const 73856093))
        (i32.mul (local.get $gy) (i32.const 19349663)))
      (i32.const 127))
  )

  ;; Returns 1 if hit (storing mtvX/mtvY/pen at bytes 0..23), else 0
  (func $circle_vs_aabb (export "circle_vs_aabb")
    (param $cx f64) (param $cy f64) (param $r f64)
    (param $minx f64) (param $miny f64) (param $maxx f64) (param $maxy f64)
    (result i32)
    (local $clx f64) (local $cly f64)
    (local $dx f64) (local $dy f64)
    (local $dsq f64) (local $dist f64)
    (local $pen f64) (local $nx f64) (local $ny f64)
    (local.set $clx (call $clamp (local.get $cx) (local.get $minx) (local.get $maxx)))
    (local.set $cly (call $clamp (local.get $cy) (local.get $miny) (local.get $maxy)))
    (local.set $dx (f64.sub (local.get $cx) (local.get $clx)))
    (local.set $dy (f64.sub (local.get $cy) (local.get $cly)))
    (local.set $dsq (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy))))
    (if (f64.ge (local.get $dsq) (f64.mul (local.get $r) (local.get $r)))
      (then (return (i32.const 0))))
    (if (f64.gt (local.get $dsq) (f64.const 1e-12))
      (then
        (local.set $dist (f64.sqrt (local.get $dsq)))
        (local.set $nx (f64.div (local.get $dx) (local.get $dist)))
        (local.set $ny (f64.div (local.get $dy) (local.get $dist)))
        (local.set $pen (f64.sub (local.get $r) (local.get $dist))))
      (else
        (local.set $nx (f64.const 0.0))
        (local.set $ny (f64.const 1.0))
        (local.set $pen (local.get $r))))
    (f64.store (i32.const 0) (f64.mul (local.get $nx) (local.get $pen)))
    (f64.store (i32.const 8) (f64.mul (local.get $ny) (local.get $pen)))
    (f64.store (i32.const 16) (local.get $pen))
    (i32.const 1)
  )

  ;; Verify Tea Room doorway width strictly within [30, 40] ft
  (func $tearoom_door_valid (export "tearoom_door_valid") (param $width_ft f64) (result i32)
    (i32.and
      (f64.ge (local.get $width_ft) (f64.const 30.0))
      (f64.le (local.get $width_ft) (f64.const 40.0)))
  )

  ;; Check whether an obstacle Y-span [min_y, max_y] blocks the protected Y=200 corridor
  (func $blocks_y200_corridor (export "blocks_y200_corridor")
    (param $min_y f64) (param $max_y f64) (param $rider_radius f64) (result i32)
    (local $band f64)
    (local.set $band (f64.max (f64.const 0.5) (local.get $rider_radius)))
    (i32.and
      (f64.gt (local.get $max_y) (f64.sub (f64.const 200.0) (local.get $band)))
      (f64.lt (local.get $min_y) (f64.add (f64.const 200.0) (local.get $band))))
  )
)
