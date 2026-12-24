;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (func $project_screen_x (export "project_screen_x") (param $vx f64) (param $vz f64) (param $focal f64) (param $vw f64) (result f64)
    (f64.add
      (f64.mul (local.get $vw) (f64.const 0.5))
      (f64.div (f64.mul (local.get $vx) (local.get $focal)) (f64.max (local.get $vz) (f64.const 0.25)))
    )
  )

  (func $project_screen_y (export "project_screen_y") (param $vy f64) (param $vz f64) (param $focal f64) (param $vh f64) (result f64)
    (f64.sub
      (f64.mul (local.get $vh) (f64.const 0.5))
      (f64.div (f64.mul (local.get $vy) (local.get $focal)) (f64.max (local.get $vz) (f64.const 0.25)))
    )
  )

  (func $coat_wrap_diffuse (export "coat_wrap_diffuse") (param $ndl f64) (param $wrap f64) (result f64)
    (f64.min
      (f64.const 1.0)
      (f64.max
        (f64.const 0.0)
        (f64.div (f64.add (local.get $ndl) (local.get $wrap)) (f64.add (f64.const 1.0) (local.get $wrap)))
      )
    )
  )
)
