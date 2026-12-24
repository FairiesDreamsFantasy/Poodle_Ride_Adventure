;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (memory (export "mem") 1)

  (func (export "anninne_pad_rgb") (result i32) (i32.const 0xB83A14))

  ;; Contact pressure in kPa from normal force and paw width (m)
  (func (export "contact_pressure_kpa") (param $force_n f64) (param $paw_width_m f64) (result f64)
    (local $b f64)
    (local.set $b (f64.max (f64.const 0.025) (f64.min (f64.const 0.14) (local.get $paw_width_m))))
    (f64.mul
      (f64.div (local.get $force_n)
               (f64.mul (f64.mul (local.get $b) (local.get $b)) (f64.const 1.12)))
      (f64.const 0.001))
  )

  ;; Linear equivalent modulus k_c / b + k_phi
  (func (export "bekker_modulus") (param $kc f64) (param $kphi f64) (param $paw_width_m f64) (result f64)
    (local $b f64)
    (local.set $b (f64.max (f64.const 0.025) (f64.min (f64.const 0.14) (local.get $paw_width_m))))
    (f64.max (f64.const 1.0)
             (f64.add (f64.div (local.get $kc) (local.get $b)) (local.get $kphi)))
  )

  ;; Pause/exit safe granular scatter speed
  (func (export "scatter_velocity_mps")
    (param $force_n f64) (param $retention f64) (param $splashes i32) (param $pause_guard i32) (result f64)
    (if (i32.or (i32.ne (local.get $pause_guard) (i32.const 0))
                (f64.le (local.get $force_n) (f64.const 0.0)))
      (then (return (f64.const 0.0))))
    (if (i32.ne (local.get $splashes) (i32.const 0))
      (then
        (return (f64.min (f64.const 3.8)
                         (f64.mul (f64.const 0.14) (f64.sqrt (local.get $force_n)))))))
    (f64.mul (local.get $retention)
      (f64.min (f64.const 2.2) (f64.mul (f64.const 0.06) (f64.sqrt (local.get $force_n)))))
  )
)
