;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Psychoacoustics & YIN Difference Kernel (WebAssembly Text)

(module
  (memory (export "memory") 2)
  ;; Memory layout:
  ;; 0..16383     : samples[2048] (f64)
  ;; 16384..24575 : cmnd[1024] (f64)

  (func $erb_bandwidth_hz (export "erb_bandwidth_hz") (param $hz f64) (result f64)
    (local $f f64)
    (local.set $f (f64.max (f64.const 0.0) (local.get $hz)))
    (f64.mul (f64.const 24.7) (f64.add (f64.mul (f64.const 0.00437) (local.get $f)) (f64.const 1.0)))
  )

  (func $schroeder_spreading_db (export "schroeder_spreading_db") (param $dz f64) (result f64)
    (local $z f64)
    (local.set $z (f64.add (f64.max (f64.const -24.0) (f64.min (f64.const 24.0) (local.get $dz))) (f64.const 0.474)))
    (f64.sub
      (f64.add (f64.const 15.81) (f64.mul (f64.const 7.5) (local.get $z)))
      (f64.mul (f64.const 17.5) (f64.sqrt (f64.add (f64.const 1.0) (f64.mul (local.get $z) (local.get $z))))))
  )

  ;; Compute YIN difference function d(tau) at offset 0 for window size $half
  (func $yin_diff_at_tau (export "yin_diff_at_tau") (param $half i32) (param $tau i32) (result f64)
    (local $j i32)
    (local $sum f64)
    (local $a f64)
    (local $b f64)
    (local $d f64)
    (local.set $j (i32.const 0))
    (local.set $sum (f64.const 0.0))
    (block $done
      (loop $loop
        (br_if $done (i32.ge_s (local.get $j) (local.get $half)))
        (local.set $a (f64.load (i32.shl (local.get $j) (i32.const 3))))
        (local.set $b (f64.load (i32.shl (i32.add (local.get $j) (local.get $tau)) (i32.const 3))))
        (local.set $d (f64.sub (local.get $a) (local.get $b)))
        (local.set $sum (f64.add (local.get $sum) (f64.mul (local.get $d) (local.get $d))))
        (local.set $j (i32.add (local.get $j) (i32.const 1)))
        (br $loop)
      )
    )
    (local.get $sum)
  )

  ;; Compute full CMND table into offset 16384 and return best tau in [tau_min, tau_max]
  (func $yin_find_best_tau (export "yin_find_best_tau")
    (param $half i32) (param $tau_min i32) (param $tau_max i32) (param $threshold f64) (result i32)
    (local $tau i32)
    (local $d f64)
    (local $run_sum f64)
    (local $c f64)
    (local $best i32)
    (local $min_c f64)

    (f64.store (i32.const 16384) (f64.const 1.0))
    (local.set $run_sum (f64.const 0.0))
    (local.set $tau (i32.const 1))
    (block $done_cmnd
      (loop $loop_cmnd
        (br_if $done_cmnd (i32.gt_s (local.get $tau) (local.get $tau_max)))
        (local.set $d (call $yin_diff_at_tau (local.get $half) (local.get $tau)))
        (local.set $run_sum (f64.add (local.get $run_sum) (local.get $d)))
        (if (f64.gt (local.get $run_sum) (f64.const 1e-18))
          (then
            (local.set $c
              (f64.div (f64.mul (local.get $d) (f64.convert_i32_s (local.get $tau))) (local.get $run_sum))))
          (else
            (local.set $c (f64.const 1.0))))
        (f64.store (i32.add (i32.const 16384) (i32.shl (local.get $tau) (i32.const 3))) (local.get $c))
        (local.set $tau (i32.add (local.get $tau) (i32.const 1)))
        (br $loop_cmnd)
      )
    )

    ;; Search first local minimum below threshold
    (local.set $tau (local.get $tau_min))
    (local.set $best (i32.const 0))
    (block $found
      (loop $search
        (br_if $found (i32.gt_s (local.get $tau) (local.get $tau_max)))
        (local.set $c (f64.load (i32.add (i32.const 16384) (i32.shl (local.get $tau) (i32.const 3)))))
        (if (f64.lt (local.get $c) (local.get $threshold))
          (then
            (block $valley_done
              (loop $valley
                (br_if $valley_done (i32.ge_s (local.get $tau) (local.get $tau_max)))
                (br_if $valley_done
                  (f64.ge
                    (f64.load (i32.add (i32.const 16384) (i32.shl (i32.add (local.get $tau) (i32.const 1)) (i32.const 3))))
                    (f64.load (i32.add (i32.const 16384) (i32.shl (local.get $tau) (i32.const 3))))))
                (local.set $tau (i32.add (local.get $tau) (i32.const 1)))
                (br $valley)
              )
            )
            (local.set $best (local.get $tau))
            (br $found)
          )
        )
        (local.set $tau (i32.add (local.get $tau) (i32.const 1)))
        (br $search)
      )
    )

    (if (i32.eq (local.get $best) (i32.const 0))
      (then
        (local.set $min_c (f64.const 2.0))
        (local.set $tau (local.get $tau_min))
        (block $done_fb
          (loop $loop_fb
            (br_if $done_fb (i32.gt_s (local.get $tau) (local.get $tau_max)))
            (local.set $c (f64.load (i32.add (i32.const 16384) (i32.shl (local.get $tau) (i32.const 3)))))
            (if (f64.lt (local.get $c) (local.get $min_c))
              (then
                (local.set $min_c (local.get $c))
                (local.set $best (local.get $tau))))
            (local.set $tau (i32.add (local.get $tau) (i32.const 1)))
            (br $loop_fb)
          )
        )
      )
    )
    (local.get $best)
  )
)
