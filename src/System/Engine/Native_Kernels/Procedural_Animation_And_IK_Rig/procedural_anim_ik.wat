;; SPDX-License-Identifier: GPL-3.0-or-later
;; procedural_anim_ik.wat — WebAssembly Law-of-Cosines cos(alpha) & Babylonian isolation
(module
  (memory (export "memory") 1)

  ;; Law of Cosines cos(alpha) = (L1^2 + d^2 - L2^2) / (2 * L1 * d), clamped to [-1, 1]
  (func (export "ik_cos_alpha") (param $l1 f64) (param $l2 f64) (param $d f64) (result f64)
    (local $num f64)
    (local $den f64)
    (local $c f64)
    (local.set $num (f64.sub (f64.add (f64.mul (local.get $l1) (local.get $l1))
                                      (f64.mul (local.get $d) (local.get $d)))
                             (f64.mul (local.get $l2) (local.get $l2))))
    (local.set $den (f64.mul (f64.const 2.0) (f64.mul (local.get $l1) (local.get $d))))
    (local.set $c (f64.div (local.get $num) (local.get $den)))
    (f64.min (f64.const 1.0) (f64.max (f64.const -1.0) (local.get $c))))

  ;; Returns 0 if character is Babylonian (90=Olga-Olivia, 91=Priscilla), else 1
  (func (export "crafted_ik_allowed") (param $poodle_id i32) (result i32)
    (if (i32.or (i32.eq (local.get $poodle_id) (i32.const 90))
                (i32.eq (local.get $poodle_id) (i32.const 91)))
      (then (return (i32.const 0))))
    (i32.const 1))

  ;; Anninne-Amelia resting tail stance constant (45.0 degrees)
  (func (export "anninne_tail_base_deg") (result f64)
    (f64.const 45.0))
)
