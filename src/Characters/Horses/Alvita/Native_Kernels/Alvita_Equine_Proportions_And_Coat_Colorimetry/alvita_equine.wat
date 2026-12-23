;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Alvita Equine Proportions (5.25 ft Shoulder / 7.0 ft Head) & Overhead Clearance Kernel

  (func (export "pra_alv_equine_shoulder_height_ft") (result f64)
    (f64.const 5.25)
  )

  (func (export "pra_alv_equine_head_height_ft") (result f64)
    (f64.const 7.0)
  )

  (func (export "pra_alv_equine_neck_lift_ft") (result f64)
    (f64.sub (f64.const 7.0) (f64.const 5.25))
  )

  (func (export "pra_alv_equine_doorway_clearance_ok") (param $overhead_ft f64) (result i32)
    (if (result i32) (f64.ge (local.get $overhead_ft) (f64.const 7.0))
      (then (i32.const 1))
      (else (i32.const 0))
    )
  )
)
