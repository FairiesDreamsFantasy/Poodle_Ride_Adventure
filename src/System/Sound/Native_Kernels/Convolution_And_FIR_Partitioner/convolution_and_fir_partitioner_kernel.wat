;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — FIR Partitioned Convolution Kernel (WebAssembly Text)
;; Direct FIR dot-product inner loop, Bessel I0 series, and partition FFT size calculator.

(module
  (memory (export "memory") 2)

  ;; Modified Bessel function of first kind I0(x) via power series
  (func $bessel_i0 (export "bessel_i0") (param $x f64) (result f64)
    (local $sum f64) (local $term f64) (local $half_x f64) (local $r f64) (local $k i32)
    (local.set $sum (f64.const 1.0))
    (local.set $term (f64.const 1.0))
    (local.set $half_x (f64.mul (f64.const 0.5) (local.get $x)))
    (local.set $k (i32.const 1))
    (block $done
      (loop $iter
        (br_if $done (i32.gt_s (local.get $k) (i32.const 25)))
        (local.set $r (f64.div (local.get $half_x) (f64.convert_i32_s (local.get $k))))
        (local.set $term (f64.mul (local.get $term) (f64.mul (local.get $r) (local.get $r))))
        (local.set $sum (f64.add (local.get $sum) (local.get $term)))
        (br_if $done (f64.lt (local.get $term) (f64.mul (f64.const 1.0e-12) (local.get $sum))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $iter)
      )
    )
    (local.get $sum)
  )

  ;; Compute smallest power-of-two FFT size >= 2 * block_size
  (func $partition_fft_size (export "partition_fft_size") (param $block_size i32) (result i32)
    (local $target i32) (local $n i32)
    (local.set $target (i32.shl (local.get $block_size) (i32.const 1)))
    (local.set $n (i32.const 2))
    (block $done
      (loop $grow
        (br_if $done (i32.ge_u (local.get $n) (local.get $target)))
        (local.set $n (i32.shl (local.get $n) (i32.const 1)))
        (br $grow)
      )
    )
    (local.get $n)
  )

  ;; Dot product of $len f32 FIR coefficients at $h_ptr and history at $x_ptr
  (func $fir_dot_f32 (export "fir_dot_f32")
    (param $h_ptr i32) (param $x_ptr i32) (param $len i32) (result f64)
    (local $acc f64) (local $i i32) (local $off i32)
    (local.set $acc (f64.const 0.0))
    (local.set $i (i32.const 0))
    (block $done
      (loop $sum
        (br_if $done (i32.ge_u (local.get $i) (local.get $len)))
        (local.set $off (i32.shl (local.get $i) (i32.const 2)))
        (local.set $acc
          (f64.add
            (local.get $acc)
            (f64.mul
              (f64.promote_f32 (f32.load (i32.add (local.get $h_ptr) (local.get $off))))
              (f64.promote_f32 (f32.load (i32.add (local.get $x_ptr) (local.get $off))))
            )
          )
        )
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $sum)
      )
    )
    (local.get $acc)
  )
)
