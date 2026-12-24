;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (memory (export "mem") 1)

  (func (export "rot_deg_per_sec") (result f64) (f64.const 180.0))
  (func (export "octant_deg") (result f64) (f64.const 45.0))

  ;; Wrap degree angle cleanly into [0, 360)
  (func (export "wrap_deg") (param $deg f64) (result f64)
    (local $d f64)
    (local.set $d (local.get $deg))
    (block $done_hi
      (loop $sub_loop
        (br_if $done_hi (f64.lt (local.get $d) (f64.const 360.0)))
        (local.set $d (f64.sub (local.get $d) (f64.const 360.0)))
        (br $sub_loop)))
    (block $done_lo
      (loop $add_loop
        (br_if $done_lo (f64.ge (local.get $d) (f64.const 0.0)))
        (local.set $d (f64.add (local.get $d) (f64.const 360.0)))
        (br $add_loop)))
    (local.get $d)
  )

  ;; Compass octant index [0..7] at 45-degree intervals
  (func (export "octant_of") (param $deg f64) (result i32)
    (local $w f64)
    (local.set $w (f64.add (local.get $deg) (f64.const 22.5)))
    (block $hi
      (loop $sl
        (br_if $hi (f64.lt (local.get $w) (f64.const 360.0)))
        (local.set $w (f64.sub (local.get $w) (f64.const 360.0)))
        (br $sl)))
    (block $lo
      (loop $al
        (br_if $lo (f64.ge (local.get $w) (f64.const 0.0)))
        (local.set $w (f64.add (local.get $w) (f64.const 360.0)))
        (br $al)))
    (i32.and (i32.trunc_f64_u (f64.div (local.get $w) (f64.const 45.0))) (i32.const 7))
  )

  ;; Smooth angular delta for Numpad 4 (-1) and Numpad 6 (+1) at 180 deg/s
  (func (export "smooth_rotate_deg") (param $heading f64) (param $rot_sign f64) (param $dt_s f64) (result f64)
    (local $dt f64)
    (local $raw f64)
    (local.set $dt (f64.min (f64.const 0.1) (f64.max (f64.const 0.0) (local.get $dt_s))))
    (local.set $raw
      (f64.add (local.get $heading)
               (f64.mul (local.get $rot_sign) (f64.mul (f64.const 180.0) (local.get $dt)))))
    (local.get $raw)
  )
)
