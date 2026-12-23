;; SPDX-License-Identifier: GPL-3.0-or-later
;; acoustic_raycasting_occlusion.wat — WebAssembly acoustic delay & echo timing kernels
(module
  (memory (export "memory") 1)

  ;; Propagation delay in milliseconds for distance in feet (c = 1125.328084 ft/s)
  (func (export "propagation_delay_ms") (param $dist_ft f64) (result f64)
    (f64.mul (f64.div (f64.max (f64.const 0.0) (local.get $dist_ft)) (f64.const 1125.328084))
             (f64.const 1000.0)))

  ;; Crafted native tap1 echo delay: 120ms for Anninne-Amelia (id=2), 150ms for others
  (func (export "native_echo_tap1_ms") (param $poodle_id i32) (result f64)
    (if (i32.eq (local.get $poodle_id) (i32.const 2))
      (then (return (f64.const 120.0))))
    (f64.const 150.0))

  ;; Crafted native tap2 echo delay: 250ms for Anninne-Amelia (id=2), 300ms for others
  (func (export "native_echo_tap2_ms") (param $poodle_id i32) (result f64)
    (if (i32.eq (local.get $poodle_id) (i32.const 2))
      (then (return (f64.const 250.0))))
    (f64.const 300.0))
)
