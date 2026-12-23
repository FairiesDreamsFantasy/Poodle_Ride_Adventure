;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Pablo 4.0 ft Body + Cowboy Hat Frustum Bounds Kernel

  (func $max_scale (param $s f64) (result f64)
    (if (result f64) (f64.ge (local.get $s) (f64.const 0.1))
      (then (local.get $s))
      (else (f64.const 0.1))
    )
  )

  (func (export "pra_pab_voxel_total_height_ft") (param $scale f64) (result f64)
    (f64.mul (f64.const 4.45) (call $max_scale (local.get $scale)))
  )

  (func (export "pra_pab_voxel_brim_diameter_ft") (param $scale f64) (result f64)
    (f64.mul (f64.const 2.4) (call $max_scale (local.get $scale)))
  )

  (func (export "pra_pab_voxel_fits_lintel")
    (param $scale f64)
    (param $lintel_ft f64)
    (result i32)
    (if (result i32)
      (f64.le
        (f64.mul (f64.const 4.45) (call $max_scale (local.get $scale)))
        (local.get $lintel_ft)
      )
      (then (i32.const 1))
      (else (i32.const 0))
    )
  )
)
