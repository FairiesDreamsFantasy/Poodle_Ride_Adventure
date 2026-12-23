;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (memory (export "mem") 1)

  (func (export "door_min_ft") (result f64) (f64.const 30.0))
  (func (export "door_max_ft") (result f64) (f64.const 40.0))
  (func (export "corridor_y_ft") (result f64) (f64.const 200.0))

  ;; Verify doorway threshold span inside [30.0, 40.0] ft
  (func (export "is_doorway_span_valid") (param $span_ft f64) (result i32)
    (i32.and
      (f64.ge (local.get $span_ft) (f64.const 30.0))
      (f64.le (local.get $span_ft) (f64.const 40.0)))
  )

  ;; Compute circle-vs-AABB edge clearance distance (ft)
  (func (export "circle_aabb_clearance")
    (param $px f64) (param $py f64) (param $radius f64)
    (param $cx f64) (param $cy f64) (param $hw f64) (param $hh f64) (result f64)
    (local $clx f64)
    (local $cly f64)
    (local $dx f64)
    (local $dy f64)
    (local.set $clx (f64.max (f64.sub (local.get $cx) (local.get $hw))
                              (f64.min (local.get $px) (f64.add (local.get $cx) (local.get $hw)))))
    (local.set $cly (f64.max (f64.sub (local.get $cy) (local.get $hh))
                              (f64.min (local.get $py) (f64.add (local.get $cy) (local.get $hh)))))
    (local.set $dx (f64.sub (local.get $px) (local.get $clx)))
    (local.set $dy (f64.sub (local.get $py) (local.get $cly)))
    (f64.sub
      (f64.sqrt (f64.add (f64.mul (local.get $dx) (local.get $dx))
                         (f64.mul (local.get $dy) (local.get $dy))))
      (f64.max (f64.const 0.5) (local.get $radius)))
  )
)
