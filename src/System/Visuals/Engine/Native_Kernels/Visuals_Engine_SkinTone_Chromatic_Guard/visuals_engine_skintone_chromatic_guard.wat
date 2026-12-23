;; SPDX-License-Identifier: GPL-3.0-or-later
;; Exact chromatic preservation for Peach +10% yellow (Dymond), shiny tan (Anninne-Amelia), and peach (Abigail).
(module
  (func (export "pra_vis_en5_const_primary") (result f64)
    (f64.const 1.1)
  )
  (func (export "pra_vis_en5_const_denom") (result f64)
    (f64.const 2.2)
  )
  (func (export "pra_vis_en5_const_bias") (result f64)
    (f64.const 0.055)
  )
  (func (export "pra_vis_en5_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 1.1)
      )
      (f64.max (f64.const 2.2) (f64.const 1.0))
    )
  )
  (func (export "pra_vis_en5_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 0.055))
      (f64.add (f64.add (f64.abs (f64.const 1.1)) (f64.abs (f64.const 0.055))) (f64.const 1.0))
    )
  )
)
