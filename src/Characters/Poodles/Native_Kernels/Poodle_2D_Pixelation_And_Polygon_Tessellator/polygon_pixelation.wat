;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (func $cross2 (export "cross2") (param $ax f64) (param $ay f64) (param $bx f64) (param $by f64) (param $cx f64) (param $cy f64) (result f64)
    (f64.sub
      (f64.mul (f64.sub (local.get $bx) (local.get $ax)) (f64.sub (local.get $cy) (local.get $ay)))
      (f64.mul (f64.sub (local.get $by) (local.get $ay)) (f64.sub (local.get $cx) (local.get $ax)))
    )
  )

  (func $cubic_bezier_1d (export "cubic_bezier_1d") (param $p0 f64) (param $p1 f64) (param $p2 f64) (param $p3 f64) (param $t f64) (result f64)
    (local $om f64)
    (local.set $om (f64.sub (f64.const 1.0) (local.get $t)))
    (f64.add
      (f64.add
        (f64.mul (f64.mul (f64.mul (local.get $om) (local.get $om)) (local.get $om)) (local.get $p0))
        (f64.mul (f64.mul (f64.mul (f64.const 3.0) (f64.mul (local.get $om) (local.get $om))) (local.get $t)) (local.get $p1))
      )
      (f64.add
        (f64.mul (f64.mul (f64.mul (f64.const 3.0) (local.get $om)) (f64.mul (local.get $t) (local.get $t))) (local.get $p2))
        (f64.mul (f64.mul (f64.mul (local.get $t) (local.get $t)) (local.get $t)) (local.get $p3))
      )
    )
  )
)
