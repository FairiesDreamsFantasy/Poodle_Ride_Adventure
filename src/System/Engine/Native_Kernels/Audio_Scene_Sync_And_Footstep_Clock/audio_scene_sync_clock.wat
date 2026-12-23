;; SPDX-License-Identifier: GPL-3.0-or-later
;; audio_scene_sync_clock.wat — WebAssembly crafted petting gains & landing energy gain
(module
  (memory (export "memory") 1)

  ;; Petting gain constant: 1.050 for Abigail (4), 1.040 for Std A (1,2,3,5), 0.0 otherwise
  (func (export "petting_gain") (param $poodle_id i32) (result f64)
    (if (i32.eq (local.get $poodle_id) (i32.const 4))
      (then (return (f64.const 1.050))))
    (if (i32.or (i32.and (i32.ge_s (local.get $poodle_id) (i32.const 1)) (i32.le_s (local.get $poodle_id) (i32.const 3)))
                (i32.eq (local.get $poodle_id) (i32.const 5)))
      (then (return (f64.const 1.040))))
    (f64.const 0.0))

  ;; Surface landing gain clamped to [0.22, 1.0] from vertical impact speed (ft/s)
  (func (export "landing_gain") (param $impact_vz f64) (result f64)
    (f64.min (f64.const 1.0)
             (f64.max (f64.const 0.22)
                      (f64.div (f64.abs (local.get $impact_vz)) (f64.const 18.0)))))
)
