;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Navigation A* & Obstacle Avoidance AI (WebAssembly Text)
;; Octile heuristic, angle normalization, 8-sector compass quantization, Cedella
;; 180 deg/s rotation advancement, Tea Room doorway & Sky Ramp checks.

(module
  (memory (export "memory") 1)

  ;; 8-way Octile heuristic: max(|dx|,|dy|) + (sqrt(2) - 1) * min(|dx|,|dy|)
  (func (export "pra_ai_nav_octile_heuristic")
    (param $x0 i32) (param $y0 i32) (param $x1 i32) (param $y1 i32)
    (result f64)
    (local $dx f64)
    (local $dy f64)
    (local $hi f64)
    (local $lo f64)
    (local.set $dx (f64.abs (f64.convert_i32_s (i32.sub (local.get $x1) (local.get $x0)))))
    (local.set $dy (f64.abs (f64.convert_i32_s (i32.sub (local.get $y1) (local.get $y0)))))
    (local.set $hi (f64.max (local.get $dx) (local.get $dy)))
    (local.set $lo (f64.min (local.get $dx) (local.get $dy)))
    (f64.add (local.get $hi) (f64.mul (f64.const 0.4142135623730950488) (local.get $lo)))
  )

  ;; Normalize heading degrees into [0.0, 360.0)
  (func (export "pra_ai_nav_normalize_deg") (param $deg f64) (result f64)
    (local $q f64)
    (local.set $q (f64.floor (f64.div (local.get $deg) (f64.const 360.0))))
    (f64.sub (local.get $deg) (f64.mul (local.get $q) (f64.const 360.0)))
  )

  ;; Compass sector index 0..7 in 45-degree increments
  (func (export "pra_ai_nav_heading_sector") (param $deg f64) (result i32)
    (local $norm f64)
    (local.set $norm (call 1 (local.get $deg)))
    (i32.rem_s
      (i32.trunc_f64_s (f64.floor (f64.div (f64.add (local.get $norm) (f64.const 22.5)) (f64.const 45.0))))
      (i32.const 8)
    )
  )

  ;; Cedella continuous 180 deg/sec heading update
  (func (export "pra_ai_nav_cedella_next_heading")
    (param $heading_deg f64)
    (param $rotate_dir i32)
    (param $dt_sec f64)
    (result f64)
    (local $clamped_dt f64)
    (local $dir f64)
    (local.set $clamped_dt (f64.max (f64.const 0.0) (local.get $dt_sec)))
    (local.set $dir (f64.const 0.0))
    (if (i32.gt_s (local.get $rotate_dir) (i32.const 0)) (then (local.set $dir (f64.const 1.0))))
    (if (i32.lt_s (local.get $rotate_dir) (i32.const 0)) (then (local.set $dir (f64.const -1.0))))
    (call 1
      (f64.add (local.get $heading_deg)
               (f64.mul (f64.mul (local.get $dir) (f64.const 180.0)) (local.get $clamped_dt)))
    )
  )

  ;; Discrete 45-degree arrow snap heading
  (func (export "pra_ai_nav_discrete_snap_heading")
    (param $heading_deg f64)
    (param $turn_steps i32)
    (result f64)
    (local $sector i32)
    (local.set $sector (call 2 (local.get $heading_deg)))
    (call 1 (f64.mul (f64.convert_i32_s (i32.add (local.get $sector) (local.get $turn_steps))) (f64.const 45.0)))
  )

  ;; Validates Tea Room doorway threshold (30..40 ft) and table clearance from Y=200 path
  (func (export "pra_ai_nav_tea_room_table_ok")
    (param $doorway_threshold_ft f64)
    (param $table_y f64)
    (param $table_radius_ft f64)
    (param $corridor_y f64)
    (result i32)
    (if (f64.or (f64.lt (local.get $doorway_threshold_ft) (f64.const 30.0))
                (f64.gt (local.get $doorway_threshold_ft) (f64.const 40.0)))
      (then (return (i32.const 0)))
    )
    (f64.ge (f64.abs (f64.sub (local.get $table_y) (local.get $corridor_y)))
            (f64.add (local.get $table_radius_ft) (f64.const 4.0)))
  )

  ;; Validates Rasta-Manor Sky Ramp 19.5 ft width and horizontal containment
  (func (export "pra_ai_nav_point_on_sky_ramp")
    (param $rel_x_ft f64)
    (param $ramp_width_ft f64)
    (result i32)
    (if (f64.gt (f64.abs (f64.sub (local.get $ramp_width_ft) (f64.const 19.5))) (f64.const 0.000001))
      (then (return (i32.const 0)))
    )
    (f64.le (f64.abs (local.get $rel_x_ft)) (f64.mul (f64.const 0.5) (local.get $ramp_width_ft)))
  )
)
