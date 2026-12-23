;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (func (export "pra_bld_brown_shoulder_height_ft") (result f64)
    (f64.div (f64.const 15.0) (f64.const 12.0))
  )

  (func (export "pra_bld_brown_chest_bark_f0") (param $exc f64) (result f64)
    (local $clamped f64)
    (local.set $clamped
      (f64.min (f64.const 1.0) (f64.max (f64.const 0.0) (local.get $exc)))
    )
    (f64.add (f64.const 320.0) (f64.mul (local.get $clamped) (f64.const 45.0)))
  )

  (func (export "pra_bld_brown_throat_formant") (param $exc f64) (result f64)
    (local $clamped f64)
    (local.set $clamped
      (f64.min (f64.const 1.0) (f64.max (f64.const 0.0) (local.get $exc)))
    )
    (f64.add (f64.const 640.0) (f64.mul (local.get $clamped) (f64.const 90.0)))
  )

  (func (export "pra_bld_brown_tea_room_path_clear") (param $npc_y_ft f64) (result i32)
    (f64.ge
      (f64.abs (f64.sub (local.get $npc_y_ft) (f64.const 200.0)))
      (f64.const 18.0)
    )
  )

  (func (export "pra_bld_brown_nose_wetness") (result f64)
    (f64.const 0.88)
  )
)
