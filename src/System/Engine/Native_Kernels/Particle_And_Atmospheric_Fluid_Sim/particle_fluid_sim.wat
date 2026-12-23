;; SPDX-License-Identifier: GPL-3.0-or-later
;; particle_fluid_sim.wat — WebAssembly particle alpha envelope & drag step
(module
  (memory (export "memory") 1)

  ;; Smooth fade-in / fade-out particle alpha curve over normalized age [0, 1]
  (func (export "particle_alpha") (param $age f64) (param $life f64) (result f64)
    (local $t f64)
    (if (f64.le (local.get $life) (f64.const 1e-9))
      (then (return (f64.const 0.0))))
    (local.set $t (f64.div (local.get $age) (local.get $life)))
    (if (f64.ge (local.get $t) (f64.const 1.0))
      (then (return (f64.const 0.0))))
    (if (f64.lt (local.get $t) (f64.const 0.15))
      (then (return (f64.div (local.get $t) (f64.const 0.15)))))
    (f64.max (f64.const 0.0)
             (f64.sub (f64.const 1.0)
                      (f64.div (f64.sub (local.get $t) (f64.const 0.15)) (f64.const 0.85)))))

  ;; Semi-implicit Euler 1D drag step: v' = v - drag * (v - wind) * dt
  (func (export "drag_step") (param $v f64) (param $wind f64) (param $drag f64) (param $dt f64) (result f64)
    (f64.sub (local.get $v)
             (f64.mul (f64.mul (local.get $drag) (f64.sub (local.get $v) (local.get $wind)))
                      (local.get $dt))))
)
