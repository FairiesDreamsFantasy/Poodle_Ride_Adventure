;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Acoustic Waveguide & FDTD Modal Kernel (WebAssembly Text)
;; Thiran 1st-order allpass fractional delay, Kelly-Lochbaum reflection coefficient,
;; and 2D FDTD CFL stability guard & 5-point discrete Laplacian update.

(module
  (memory (export "memory") 2)

  ;; Thiran 1st-order allpass coefficient C = (1 - frac) / (1 + frac)
  (func $thiran_coeff (export "thiran_coeff") (param $frac f64) (result f64)
    (local $c f64)
    (local.set $c (f64.div (f64.sub (f64.const 1.0) (local.get $frac)) (f64.add (f64.const 1.0) (local.get $frac))))
    (if (f64.gt (local.get $c) (f64.const 0.95)) (then (return (f64.const 0.95))))
    (if (f64.lt (local.get $c) (f64.const -0.95)) (then (return (f64.const -0.95))))
    (local.get $c)
  )

  ;; Kelly-Lochbaum acoustic junction reflection k = (A1 - A2) / (A1 + A2)
  (func $kl_reflection (export "kl_reflection") (param $a1 f64) (param $a2 f64) (result f64)
    (local $sum f64) (local $k f64)
    (local.set $sum (f64.add (local.get $a1) (local.get $a2)))
    (if (f64.le (local.get $sum) (f64.const 1.0e-9)) (then (return (f64.const 0.0))))
    (local.set $k (f64.div (f64.sub (local.get $a1) (local.get $a2)) (local.get $sum)))
    (if (f64.gt (local.get $k) (f64.const 0.995)) (then (return (f64.const 0.995))))
    (if (f64.lt (local.get $k) (f64.const -0.995)) (then (return (f64.const -0.995))))
    (local.get $k)
  )

  ;; 2D wave equation CFL numerical stability check (0 < lambda <= 1/sqrt(2))
  (func $fdtd_is_cfl_stable (export "fdtd_is_cfl_stable") (param $lambda f64) (result i32)
    (if (f64.le (local.get $lambda) (f64.const 0.0)) (then (return (i32.const 0))))
    (f64.le (local.get $lambda) (f64.const 0.7071067811865476))
  )

  ;; 2D FDTD interior cell update with viscous damping
  (func $fdtd_cell_update (export "fdtd_cell_update")
    (param $u_c f64) (param $u_p f64)
    (param $u_l f64) (param $u_r f64) (param $u_u f64) (param $u_d f64)
    (param $lam2 f64) (param $sigma f64)
    (result f64)
    (local $lap f64) (local $num f64) (local $res f64)
    (local.set $lap
      (f64.sub
        (f64.add (f64.add (local.get $u_l) (local.get $u_r)) (f64.add (local.get $u_u) (local.get $u_d)))
        (f64.mul (f64.const 4.0) (local.get $u_c))
      )
    )
    (local.set $num
      (f64.add
        (f64.sub
          (f64.mul (f64.const 2.0) (local.get $u_c))
          (f64.mul (f64.sub (f64.const 1.0) (local.get $sigma)) (local.get $u_p))
        )
        (f64.mul (local.get $lam2) (local.get $lap))
      )
    )
    (local.set $res (f64.div (local.get $num) (f64.add (f64.const 1.0) (local.get $sigma))))
    (if (f64.lt (f64.abs (local.get $res)) (f64.const 1.0e-24))
      (then (return (f64.const 0.0)))
    )
    (local.get $res)
  )
)
