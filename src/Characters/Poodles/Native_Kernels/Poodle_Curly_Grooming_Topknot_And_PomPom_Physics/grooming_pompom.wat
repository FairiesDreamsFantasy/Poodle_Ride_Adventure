;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (memory (export "mem") 1)

  (func (export "pi") (result f64) (f64.const 3.14159265358979323846))

  ;; Volume-conserving lateral scale: 1 / sqrt(clamp(sy, 0.55, 1.45))
  (func (export "lateral_squash_scale") (param $sy f64) (result f64)
    (local $clamped f64)
    (local.set $clamped (f64.max (f64.const 0.55) (f64.min (f64.const 1.45) (local.get $sy))))
    (f64.div (f64.const 1.0) (f64.sqrt (local.get $clamped)))
  )

  ;; Rest spherical pom-pom volume: (4/3) * pi * r^3
  (func (export "rest_volume_cm3") (param $radius_cm f64) (result f64)
    (local $r f64)
    (local.set $r (f64.max (f64.const 1.5) (f64.min (f64.const 28.0) (local.get $radius_cm))))
    (f64.mul
      (f64.div (f64.const 4.0) (f64.const 3.0))
      (f64.mul (f64.const 3.14159265358979323846)
               (f64.mul (local.get $r) (f64.mul (local.get $r) (local.get $r)))))
  )

  ;; Deformed ellipsoid volume with det(F) == 1 invariant
  (func (export "deformed_volume_cm3") (param $radius_cm f64) (param $sy f64) (result f64)
    (local $r f64)
    (local $cy f64)
    (local $lat f64)
    (local.set $r (f64.max (f64.const 1.5) (f64.min (f64.const 28.0) (local.get $radius_cm))))
    (local.set $cy (f64.max (f64.const 0.55) (f64.min (f64.const 1.45) (local.get $sy))))
    (local.set $lat (f64.div (f64.const 1.0) (f64.sqrt (local.get $cy))))
    (f64.mul
      (f64.div (f64.const 4.0) (f64.const 3.0))
      (f64.mul (f64.const 3.14159265358979323846)
        (f64.mul (f64.mul (local.get $r) (local.get $lat))
          (f64.mul (f64.mul (local.get $r) (local.get $cy))
                   (f64.mul (local.get $r) (local.get $lat))))))
  )

  ;; Curl vertical height locked directly to poodle_y_offset
  (func (export "eval_curl_y") (param $radius_cm f64) (param $phase_t f64) (param $poodle_y f64) (result f64)
    (local $t f64)
    (local.set $t (f64.max (f64.const 0.0) (f64.min (f64.const 1.0) (local.get $phase_t))))
    (f64.add (local.get $poodle_y)
             (f64.mul (local.get $radius_cm) (f64.sub (f64.const 1.0) (f64.mul (f64.const 2.0) (local.get $t)))))
  )
)
