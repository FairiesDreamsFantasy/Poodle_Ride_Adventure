;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (memory (export "mem") 1)

  ;; Compute Kelvin-Voigt collar tensile force (N)
  (func (export "tensile_force_n")
    (param $disp_m f64) (param $vel_mps f64) (param $k f64) (param $c f64) (param $slack f64)
    (param $is_crafted i32) (param $grasping i32) (result f64)
    (local $stretch f64)
    (if (i32.or (i32.eqz (local.get $is_crafted)) (i32.eqz (local.get $grasping)))
      (then (return (f64.const 0.0))))
    (local.set $stretch (f64.max (f64.const 0.0) (f64.sub (local.get $disp_m) (local.get $slack))))
    (if (f64.le (local.get $stretch) (f64.const 0.0))
      (then (return (f64.const 0.0))))
    (f64.max (f64.const 0.0)
      (f64.add (f64.mul (local.get $k) (local.get $stretch))
               (f64.mul (local.get $c) (local.get $vel_mps))))
  )

  ;; Haptic low-frequency rumble normalized [0, 1]
  (func (export "haptic_low_freq_01") (param $force_n f64) (param $yield_n f64) (result f64)
    (local $ratio f64)
    (local.set $ratio (f64.min (f64.const 1.5)
                               (f64.div (local.get $force_n) (f64.max (f64.const 50.0) (local.get $yield_n)))))
    (f64.max (f64.const 0.0) (f64.min (f64.const 1.0) (f64.mul (f64.const 0.85) (local.get $ratio))))
  )

  ;; Decoupled head_y == poodle_y invariant
  (func (export "stabilized_head_y") (param $poodle_y f64) (param $rider_lean_y f64) (result f64)
    (local.get $poodle_y)
  )
)
