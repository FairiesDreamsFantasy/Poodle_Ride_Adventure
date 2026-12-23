;; SPDX-License-Identifier: GPL-3.0-or-later
;; Animal Poodle Behavior, Gait Cadence & Babylonian Isolation Kernel (WebAssembly Text)

(module
  ;; Returns 1 if Babylonian character (6=Olga-Olivia, 7=Priscilla), else 0
  (func (export "is_babylonian") (param $id i32) (result i32)
    (i32.or (i32.eq (local.get $id) (i32.const 6))
            (i32.eq (local.get $id) (i32.const 7))))

  ;; Lookup canonical gallop period (ms): 400.0 Std A, 300.0 Std AA, 0.0 Babylonian
  (func (export "gallop_period_ms") (param $id i32) (result f64)
    (if (i32.or (i32.eq (local.get $id) (i32.const 0))
                (i32.or (i32.eq (local.get $id) (i32.const 1))
                        (i32.or (i32.eq (local.get $id) (i32.const 2))
                                (i32.eq (local.get $id) (i32.const 4)))))
      (then (return (f64.const 400.0))))
    (if (i32.or (i32.eq (local.get $id) (i32.const 3))
                (i32.eq (local.get $id) (i32.const 5)))
      (then (return (f64.const 300.0))))
    (f64.const 0.0))

  ;; Lookup standardized petting audio gain: 1.040 (Abigay/Anninne/Dymond), 1.050 (Abigail), 1.0 (Classic), 0.8 (Babylonian)
  (func (export "petting_gain") (param $id i32) (result f64)
    (if (i32.le_u (local.get $id) (i32.const 2))
      (then (return (f64.const 1.040))))
    (if (i32.eq (local.get $id) (i32.const 3))
      (then (return (f64.const 1.050))))
    (if (i32.le_u (local.get $id) (i32.const 5))
      (then (return (f64.const 1.000))))
    (f64.const 0.800))

  ;; Lookup canonical bark base gain: 0.5125 for Abigay Rose Kone (+2.5% above 0.50)
  (func (export "bark_base_gain") (param $id i32) (result f64)
    (if (i32.eq (local.get $id) (i32.const 0))
      (then (return (f64.const 0.5125))))
    (if (i32.le_u (local.get $id) (i32.const 5))
      (then (return (f64.const 0.5000))))
    (f64.const 0.3500))

  ;; Standardization "A" Head Stability: head_y = base_y + poodle_y_offset (independent of rider_y_offset)
  (func (export "head_y_stable") (param $base_y f64) (param $poodle_y f64) (param $rider_y f64) (result f64)
    (f64.add (local.get $base_y) (local.get $poodle_y)))

  ;; Decide gait code: 0=Idle, 1=NyhabinghiVerySlow, 2=NyhabinghiSlow, 3=Trot, 4=Gallop123, 5=StandJump, 6=RunJump, 7=Babylonian
  (func (export "decide_gait")
    (param $id i32) (param $speed f64) (param $stamina f64) (param $jump_req i32)
    (result i32)
    (if (i32.or (i32.eq (local.get $id) (i32.const 6))
                (i32.eq (local.get $id) (i32.const 7)))
      (then
        (if (f64.gt (local.get $speed) (f64.const 0.1))
          (then (return (i32.const 7)))
          (else (return (i32.const 0))))))
    (if (i32.ne (local.get $jump_req) (i32.const 0))
      (then
        (if (f64.ge (local.get $speed) (f64.const 8.0))
          (then (return (i32.const 6)))
          (else (return (i32.const 5))))))
    (if (f64.lt (local.get $speed) (f64.const 0.25)) (then (return (i32.const 0))))
    (if (f64.lt (local.get $speed) (f64.const 2.2))  (then (return (i32.const 1))))
    (if (f64.lt (local.get $speed) (f64.const 4.8))  (then (return (i32.const 2))))
    (if (i32.or (f64.lt (local.get $speed) (f64.const 9.5))
                (f64.lt (local.get $stamina) (f64.const 0.12)))
      (then (return (i32.const 3))))
    (i32.const 4))
)
