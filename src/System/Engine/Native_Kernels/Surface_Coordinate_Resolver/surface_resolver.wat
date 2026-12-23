;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Priority-Layered Surface Coordinate Resolver Kernel (WebAssembly Text)

(module
  (func $rect_edge_distance (export "rect_edge_distance")
    (param $x f64) (param $y f64) (param $minx f64) (param $miny f64) (param $maxx f64) (param $maxy f64)
    (result f64)
    (if (i32.or
          (i32.or (f64.lt (local.get $x) (local.get $minx)) (f64.gt (local.get $x) (local.get $maxx)))
          (i32.or (f64.lt (local.get $y) (local.get $miny)) (f64.gt (local.get $y) (local.get $maxy))))
      (then (return (f64.const -1.0))))
    (f64.min
      (f64.min (f64.sub (local.get $x) (local.get $minx)) (f64.sub (local.get $maxx) (local.get $x)))
      (f64.min (f64.sub (local.get $y) (local.get $miny)) (f64.sub (local.get $maxy) (local.get $y))))
  )

  (func $circle_edge_distance (export "circle_edge_distance")
    (param $x f64) (param $y f64) (param $cx f64) (param $cy f64) (param $r f64) (result f64)
    (local $dx f64) (local $dy f64) (local $d f64)
    (local.set $dx (f64.sub (local.get $x) (local.get $cx)))
    (local.set $dy (f64.sub (local.get $y) (local.get $cy)))
    (local.set $d (f64.sqrt (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))))
    (if (f64.gt (local.get $d) (local.get $r)) (then (return (f64.const -1.0))))
    (f64.sub (local.get $r) (local.get $d))
  )

  (func $is_wet_surface (export "is_wet_surface") (param $mat i32) (result i32)
    (i32.or
      (i32.or (i32.eq (local.get $mat) (i32.const 6)) (i32.eq (local.get $mat) (i32.const 13)))
      (i32.or
        (i32.or (i32.eq (local.get $mat) (i32.const 23)) (i32.eq (local.get $mat) (i32.const 24)))
        (i32.eq (local.get $mat) (i32.const 25))))
  )
)
