;; SPDX-License-Identifier: GPL-3.0-or-later
;; physics_constraints_springs.wat — WebAssembly harmonic spring energy & Verlet constraint
(module
  (memory (export "memory") 1)

  ;; Total mechanical energy E = 0.5*m*v^2 + 0.5*m*w^2*(x - target)^2
  (func (export "spring_energy")
    (param $x f64) (param $target f64) (param $v f64) (param $omega f64) (param $mass f64)
    (result f64)
    (local $dx f64)
    (local $ke f64)
    (local $pe f64)
    (local.set $dx (f64.sub (local.get $x) (local.get $target)))
    (local.set $ke (f64.mul (f64.const 0.5) (f64.mul (local.get $mass) (f64.mul (local.get $v) (local.get $v)))))
    (local.set $pe (f64.mul (f64.const 0.5)
                            (f64.mul (f64.mul (local.get $mass) (f64.mul (local.get $omega) (local.get $omega)))
                                     (f64.mul (local.get $dx) (local.get $dx)))))
    (f64.add (local.get $ke) (local.get $pe)))

  ;; Head-stability invariant verifier: returns poodle_rhythm_y unchanged regardless of rider_lean_y
  (func (export "standardized_head_y")
    (param $poodle_rhythm_y f64) (param $rider_lean_y f64) (result f64)
    (drop (local.get $rider_lean_y))
    (local.get $poodle_rhythm_y))
)
