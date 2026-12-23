;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — HD Audio Mastering & Dither Kernel (WebAssembly Text)
;; Mid/Side energy-preserving encode/decode, 4x cubic true-peak sample evaluator,
;; and stereo phase correlation denominator guard.

(module
  (memory (export "memory") 1)

  ;; Mid = (L + R) * 1/sqrt(2)
  (func $ms_mid (export "ms_mid") (param $l f64) (param $r f64) (result f64)
    (f64.mul (f64.add (local.get $l) (local.get $r)) (f64.const 0.7071067811865476))
  )

  ;; Side = (L - R) * 1/sqrt(2)
  (func $ms_side (export "ms_side") (param $l f64) (param $r f64) (result f64)
    (f64.mul (f64.sub (local.get $l) (local.get $r)) (f64.const 0.7071067811865476))
  )

  ;; Evaluate 4-point cubic inter-sample peak across t in {0, 0.25, 0.5, 0.75}
  (func $true_peak_4x (export "true_peak_4x")
    (param $xm1 f64) (param $x0 f64) (param $x1 f64) (param $x2 f64) (result f64)
    (local $c1 f64) (local $c2 f64) (local $c3 f64)
    (local $peak f64) (local $t f64) (local $v f64) (local $i i32)

    (local.set $c1 (f64.mul (f64.const 0.5) (f64.sub (local.get $x1) (local.get $xm1))))
    (local.set $c2
      (f64.sub
        (f64.add
          (f64.sub (local.get $xm1) (f64.mul (f64.const 2.5) (local.get $x0)))
          (f64.mul (f64.const 2.0) (local.get $x1))
        )
        (f64.mul (f64.const 0.5) (local.get $x2))
      )
    )
    (local.set $c3
      (f64.add
        (f64.mul (f64.const 0.5) (f64.sub (local.get $x2) (local.get $xm1)))
        (f64.mul (f64.const 1.5) (f64.sub (local.get $x0) (local.get $x1)))
      )
    )
    (local.set $peak (f64.abs (local.get $x0)))
    (local.set $i (i32.const 1))
    (block $done
      (loop $sub
        (br_if $done (i32.gt_s (local.get $i) (i32.const 3)))
        (local.set $t (f64.mul (f64.const 0.25) (f64.convert_i32_s (local.get $i))))
        (local.set $v
          (f64.abs
            (f64.add
              (f64.mul
                (f64.add
                  (f64.mul
                    (f64.add (f64.mul (local.get $c3) (local.get $t)) (local.get $c2))
                    (local.get $t)
                  )
                  (local.get $c1)
                )
                (local.get $t)
              )
              (local.get $x0)
            )
          )
        )
        (if (f64.gt (local.get $v) (local.get $peak))
          (then (local.set $peak (local.get $v)))
        )
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $sub)
      )
    )
    (local.get $peak)
  )

  ;; Stereo phase correlation r = sum_lr / sqrt(sum_l2 * sum_r2) clamped to [-1, +1]
  (func $stereo_correlation (export "stereo_correlation")
    (param $sum_l2 f64) (param $sum_r2 f64) (param $sum_lr f64) (result f64)
    (local $den f64) (local $r f64)
    (local.set $den (f64.sqrt (f64.mul (local.get $sum_l2) (local.get $sum_r2))))
    (if (f64.le (local.get $den) (f64.const 1.0e-12)) (then (return (f64.const 0.0))))
    (local.set $r (f64.div (local.get $sum_lr) (local.get $den)))
    (if (f64.gt (local.get $r) (f64.const 1.0)) (then (return (f64.const 1.0))))
    (if (f64.lt (local.get $r) (f64.const -1.0)) (then (return (f64.const -1.0))))
    (local.get $r)
  )
)
