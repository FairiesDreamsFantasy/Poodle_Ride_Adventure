;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Kitchen Staff Modest Attire Geometry & Dishwasher Pipe Clearance Kernel

  (func $max_scale (param $s f64) (result f64)
    (if (result f64) (f64.ge (local.get $s) (f64.const 0.1))
      (then (local.get $s))
      (else (f64.const 0.1))
    )
  )

  (func (export "pra_kit_staff_dress_width_px")
    (param $role i32)
    (param $scale f64)
    (result f64)
    (local $s f64)
    (local.set $s (call $max_scale (local.get $scale)))
    (if (result f64) (i32.eq (local.get $role) (i32.const 0))
      (then (f64.mul (f64.const 40.0) (local.get $s)))
      (else (f64.mul (f64.const 30.0) (local.get $s)))
    )
  )

  (func (export "pra_kit_staff_apron_hex_rgb") (param $role i32) (result i32)
    (if (result i32) (i32.eq (local.get $role) (i32.const 0))
      (then (i32.const 0x4B0082))
      (else (i32.const 0xFFFFFF))
    )
  )

  (func (export "pra_kit_staff_north_wall_safe") (param $dist_ft f64) (result i32)
    (if (result i32) (f64.ge (local.get $dist_ft) (f64.const 3.0))
      (then (i32.const 1))
      (else (i32.const 0))
    )
  )
)
