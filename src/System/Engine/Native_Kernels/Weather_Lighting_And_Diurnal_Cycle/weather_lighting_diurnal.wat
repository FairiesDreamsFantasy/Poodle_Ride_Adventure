;; SPDX-License-Identifier: GPL-3.0-or-later
;; weather_lighting_diurnal.wat — WebAssembly Storybook Night Mode & Wetness math
(module
  (memory (export "memory") 1)

  ;; Storybook 16:00-03:00 wellness night mode predicate
  (func (export "is_storybook_night_mode") (param $hour i32) (param $minute i32) (result i32)
    (if (i32.or (i32.lt_s (local.get $hour) (i32.const 0))
                (i32.gt_s (local.get $hour) (i32.const 23)))
      (then (return (i32.const 0))))
    (if (i32.ge_s (local.get $hour) (i32.const 16))
      (then (return (i32.const 1))))
    (if (i32.lt_s (local.get $hour) (i32.const 3))
      (then (return (i32.const 1))))
    (if (i32.and (i32.eq (local.get $hour) (i32.const 3))
                 (i32.eq (local.get $minute) (i32.const 0)))
      (then (return (i32.const 1))))
    (i32.const 0))

  ;; Effective friction under surface wetness [0, 1]
  (func (export "wet_friction") (param $base_friction f64) (param $wetness f64) (result f64)
    (f64.mul (local.get $base_friction)
             (f64.sub (f64.const 1.0) (f64.mul (f64.const 0.24) (local.get $wetness)))))

  ;; Acoustic splash damping in dB
  (func (export "wet_acoustic_damping_db") (param $wetness f64) (result f64)
    (f64.mul (f64.const 2.4) (local.get $wetness)))
)
