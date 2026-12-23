;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Surround Ambisonics & Radix-2 FFT Kernel (WebAssembly Text)
;; Complex butterfly primitive, bit-reversal index helper, and 1st-order FOA decoder dot.

(module
  (memory (export "memory") 4)

  ;; Power-of-two validation in [2, 4096]
  (func $is_power_of_two (export "is_power_of_two") (param $n i32) (result i32)
    (if (i32.lt_u (local.get $n) (i32.const 2))
      (then (return (i32.const 0)))
    )
    (if (i32.gt_u (local.get $n) (i32.const 4096))
      (then (return (i32.const 0)))
    )
    (i32.eqz (i32.and (local.get $n) (i32.sub (local.get $n) (i32.const 1))))
  )

  ;; In-place radix-2 complex butterfly on linear memory complex f64 pairs (16 bytes each)
  (func $fft_butterfly (export "fft_butterfly")
    (param $u_ptr i32) (param $v_ptr i32) (param $w_re f64) (param $w_im f64)
    (local $u_re f64) (local $u_im f64)
    (local $v_re f64) (local $v_im f64)
    (local $t_re f64) (local $t_im f64)

    (local.set $u_re (f64.load offset=0 (local.get $u_ptr)))
    (local.set $u_im (f64.load offset=8 (local.get $u_ptr)))
    (local.set $v_re (f64.load offset=0 (local.get $v_ptr)))
    (local.set $v_im (f64.load offset=8 (local.get $v_ptr)))

    (local.set $t_re (f64.sub (f64.mul (local.get $v_re) (local.get $w_re)) (f64.mul (local.get $v_im) (local.get $w_im))))
    (local.set $t_im (f64.add (f64.mul (local.get $v_re) (local.get $w_im)) (f64.mul (local.get $v_im) (local.get $w_re))))

    (f64.store offset=0 (local.get $u_ptr) (f64.add (local.get $u_re) (local.get $t_re)))
    (f64.store offset=8 (local.get $u_ptr) (f64.add (local.get $u_im) (local.get $t_im)))
    (f64.store offset=0 (local.get $v_ptr) (f64.sub (local.get $u_re) (local.get $t_re)))
    (f64.store offset=8 (local.get $v_ptr) (f64.sub (local.get $u_im) (local.get $t_im)))
  )

  ;; 1st-order FOA B-format virtual speaker projection with max-rE weighting
  (func $ambi_decode_speaker (export "ambi_decode_speaker")
    (param $w f64) (param $y f64) (param $z f64) (param $x f64)
    (param $dx f64) (param $dy f64) (param $dz f64)
    (param $max_re f64) (param $inv_speakers f64)
    (result f64)
    (local $dot f64)
    (local.set $dot
      (f64.add
        (f64.add (f64.mul (local.get $x) (local.get $dx)) (f64.mul (local.get $y) (local.get $dy)))
        (f64.mul (local.get $z) (local.get $dz))
      )
    )
    (f64.mul
      (local.get $inv_speakers)
      (f64.add (local.get $w) (f64.mul (f64.mul (f64.const 2.0) (local.get $max_re)) (local.get $dot)))
    )
  )
)
