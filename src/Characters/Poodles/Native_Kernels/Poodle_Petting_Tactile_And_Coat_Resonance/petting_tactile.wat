;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; 1=Abigay(1.040), 2=Anninne(1.040), 3=Dymond(1.040), 4=Abigail(1.050), other=0.0
  (func $petting_gain_for_id (export "petting_gain_for_id") (param $id i32) (result f64)
    (if (result f64) (i32.eq (local.get $id) (i32.const 4))
      (then (f64.const 1.050))
      (else
        (if (result f64)
          (i32.and (i32.ge_s (local.get $id) (i32.const 1)) (i32.le_s (local.get $id) (i32.const 3)))
          (then (f64.const 1.040))
          (else (f64.const 0.0))
        )
      )
    )
  )
)
