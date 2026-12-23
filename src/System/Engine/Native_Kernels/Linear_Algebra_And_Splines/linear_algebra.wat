;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — 3D Linear Algebra & Splines Kernel (WebAssembly Text)

(module
  (memory (export "memory") 1)
  ;; 0..127   : Matrix A (16 f64)
  ;; 128..255 : Matrix B (16 f64)
  ;; 256..383 : Matrix Out (16 f64)

  (func $v3_dot (export "v3_dot")
    (param $ax f64) (param $ay f64) (param $az f64)
    (param $bx f64) (param $by f64) (param $bz f64)
    (result f64)
    (f64.add
      (f64.add (f64.mul (local.get $ax) (local.get $bx)) (f64.mul (local.get $ay) (local.get $by)))
      (f64.mul (local.get $az) (local.get $bz)))
  )

  (func $bezier_1d (export "bezier_1d")
    (param $p0 f64) (param $p1 f64) (param $p2 f64) (param $p3 f64) (param $t f64) (result f64)
    (local $u f64) (local $iu f64)
    (local.set $u (f64.max (f64.const 0.0) (f64.min (f64.const 1.0) (local.get $t))))
    (local.set $iu (f64.sub (f64.const 1.0) (local.get $u)))
    (f64.add
      (f64.add
        (f64.mul (local.get $p0) (f64.mul (local.get $iu) (f64.mul (local.get $iu) (local.get $iu))))
        (f64.mul (local.get $p1) (f64.mul (f64.const 3.0) (f64.mul (local.get $iu) (f64.mul (local.get $iu) (local.get $u))))))
      (f64.add
        (f64.mul (local.get $p2) (f64.mul (f64.const 3.0) (f64.mul (local.get $iu) (f64.mul (local.get $u) (local.get $u)))))
        (f64.mul (local.get $p3) (f64.mul (local.get $u) (f64.mul (local.get $u) (local.get $u))))))
  )

  (func $mat4_mul (export "mat4_mul")
    (local $col i32) (local $row i32) (local $k i32)
    (local $sum f64) (local $va f64) (local $vb f64)
    (local.set $col (i32.const 0))
    (block $d_col
      (loop $l_col
        (br_if $d_col (i32.ge_s (local.get $col) (i32.const 4)))
        (local.set $row (i32.const 0))
        (block $d_row
          (loop $l_row
            (br_if $d_row (i32.ge_s (local.get $row) (i32.const 4)))
            (local.set $sum (f64.const 0.0))
            (local.set $k (i32.const 0))
            (block $d_k
              (loop $l_k
                (br_if $d_k (i32.ge_s (local.get $k) (i32.const 4)))
                (local.set $va (f64.load (i32.shl (i32.add (i32.shl (local.get $k) (i32.const 2)) (local.get $row)) (i32.const 3))))
                (local.set $vb (f64.load (i32.add (i32.const 128) (i32.shl (i32.add (i32.shl (local.get $col) (i32.const 2)) (local.get $k)) (i32.const 3)))))
                (local.set $sum (f64.add (local.get $sum) (f64.mul (local.get $va) (local.get $vb))))
                (local.set $k (i32.add (local.get $k) (i32.const 1)))
                (br $l_k)
              )
            )
            (f64.store (i32.add (i32.const 256) (i32.shl (i32.add (i32.shl (local.get $col) (i32.const 2)) (local.get $row)) (i32.const 3))) (local.get $sum))
            (local.set $row (i32.add (local.get $row) (i32.const 1)))
            (br $l_row)
          )
        )
        (local.set $col (i32.add (local.get $col) (i32.const 1)))
        (br $l_col)
      )
    )
  )
)
