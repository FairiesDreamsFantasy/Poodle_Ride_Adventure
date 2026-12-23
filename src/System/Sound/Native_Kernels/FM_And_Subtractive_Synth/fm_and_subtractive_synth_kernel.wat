;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — FM & Subtractive Synthesizer Kernel (WebAssembly Text)
;; Band-limited PolyBLEP residual, ZDF State-Variable Filter tick, and phase advance.

(module
  (memory (export "memory") 2)

  ;; PolyBLEP anti-aliasing correction polynomial
  (func $polyblep (export "polyblep") (param $t f64) (param $dt f64) (result f64)
    (local $x f64)
    (if (f64.le (local.get $dt) (f64.const 0.0))
      (then (return (f64.const 0.0)))
    )
    (if (f64.lt (local.get $t) (local.get $dt))
      (then
        (local.set $x (f64.div (local.get $t) (local.get $dt)))
        (return
          (f64.sub
            (f64.sub (f64.add (local.get $x) (local.get $x)) (f64.mul (local.get $x) (local.get $x)))
            (f64.const 1.0)
          )
        )
      )
    )
    (if (f64.gt (local.get $t) (f64.sub (f64.const 1.0) (local.get $dt)))
      (then
        (local.set $x (f64.div (f64.sub (local.get $t) (f64.const 1.0)) (local.get $dt)))
        (return
          (f64.add
            (f64.add (f64.mul (local.get $x) (local.get $x)) (f64.add (local.get $x) (local.get $x)))
            (f64.const 1.0)
          )
        )
      )
    )
    (f64.const 0.0)
  )

  ;; Band-limited PolyBLEP sawtooth sample at phase $t in [0, 1)
  (func $polyblep_saw (export "polyblep_saw") (param $t f64) (param $dt f64) (result f64)
    (f64.sub
      (f64.sub (f64.mul (f64.const 2.0) (local.get $t)) (f64.const 1.0))
      (call $polyblep (local.get $t) (local.get $dt))
    )
  )

  ;; Cytomic Zero-Delay Feedback SVF tick.
  ;; Slot layout at $ptr: [k, a1, a2, a3, ic1eq, ic2eq] (6 x f64 = 48 bytes)
  ;; Mode: 0=LP, 1=HP, 2=BP, 3=Notch
  (func $zdf_svf_tick (export "zdf_svf_tick")
    (param $ptr i32) (param $input f64) (param $mode i32) (result f64)
    (local $v0 f64) (local $k f64) (local $a1 f64) (local $a2 f64) (local $a3 f64)
    (local $ic1 f64) (local $ic2 f64)
    (local $v1 f64) (local $v2 f64) (local $v3 f64)
    (local $nic1 f64) (local $nic2 f64)

    (local.set $v0
      (if (result f64) (f64.ne (local.get $input) (local.get $input))
        (then (f64.const 0.0))
        (else (local.get $input))
      )
    )
    (local.set $k (f64.load offset=0 (local.get $ptr)))
    (local.set $a1 (f64.load offset=8 (local.get $ptr)))
    (local.set $a2 (f64.load offset=16 (local.get $ptr)))
    (local.set $a3 (f64.load offset=24 (local.get $ptr)))
    (local.set $ic1 (f64.load offset=32 (local.get $ptr)))
    (local.set $ic2 (f64.load offset=40 (local.get $ptr)))

    (local.set $v3 (f64.sub (local.get $v0) (local.get $ic2)))
    (local.set $v1 (f64.add (f64.mul (local.get $a1) (local.get $ic1)) (f64.mul (local.get $a2) (local.get $v3))))
    (local.set $v2
      (f64.add
        (f64.add (local.get $ic2) (f64.mul (local.get $a2) (local.get $ic1)))
        (f64.mul (local.get $a3) (local.get $v3))
      )
    )

    (local.set $nic1 (f64.sub (f64.mul (f64.const 2.0) (local.get $v1)) (local.get $ic1)))
    (local.set $nic2 (f64.sub (f64.mul (f64.const 2.0) (local.get $v2)) (local.get $ic2)))
    (if (f64.lt (f64.abs (local.get $nic1)) (f64.const 1.0e-24))
      (then (local.set $nic1 (f64.const 0.0)))
    )
    (if (f64.lt (f64.abs (local.get $nic2)) (f64.const 1.0e-24))
      (then (local.set $nic2 (f64.const 0.0)))
    )
    (f64.store offset=32 (local.get $ptr) (local.get $nic1))
    (f64.store offset=40 (local.get $ptr) (local.get $nic2))

    (if (i32.eq (local.get $mode) (i32.const 1))
      (then (return (f64.sub (f64.sub (local.get $v0) (f64.mul (local.get $k) (local.get $v1))) (local.get $v2))))
    )
    (if (i32.eq (local.get $mode) (i32.const 2))
      (then (return (local.get $v1)))
    )
    (if (i32.eq (local.get $mode) (i32.const 3))
      (then (return (f64.sub (local.get $v0) (f64.mul (local.get $k) (local.get $v1)))))
    )
    (local.get $v2)
  )
)
