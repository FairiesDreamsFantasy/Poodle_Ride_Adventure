;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Building Blocks & Flooring Classifier AI (WebAssembly Text)
;; Exports Tea Room doorway (30..40ft) & Y=200 corridor auditors,
;; Dishwasher Room valve/pipe auditor, and dynamic arena biome material inference.

(module
  (memory (export "memory") 1)

  ;; Tea Room doorway width validator: 30.0 <= width_ft <= 40.0
  (func (export "pra_ai_floor_audit_tearoom_door") (param $w f64) (result i32)
    (i32.and (f64.ge (local.get $w) (f64.const 30.0))
             (f64.le (local.get $w) (f64.const 40.0)))
  )

  ;; Tea Room single table corridor check: must clear Y = 200 +/- 14
  (func (export "pra_ai_floor_table_clears_y200") (param $center_y f64) (param $half_depth f64) (result i32)
    (local $tmin f64)
    (local $tmax f64)
    (local.set $tmin (f64.sub (local.get $center_y) (f64.abs (local.get $half_depth))))
    (local.set $tmax (f64.add (local.get $center_y) (f64.abs (local.get $half_depth))))
    (i32.eqz (i32.and (f64.gt (local.get $tmax) (f64.const 186.0))
                      (f64.lt (local.get $tmin) (f64.const 214.0))))
  )

  ;; Dishwasher Room audit: units > 0, pipes >= units, red valve present & ON
  (func (export "pra_ai_floor_audit_dishwasher_room")
    (param $units i32) (param $pipes i32) (param $red_valve i32) (param $is_on i32) (result i32)
    (i32.and
      (i32.and (i32.gt_u (local.get $units) (i32.const 0))
               (i32.ge_u (local.get $pipes) (local.get $units)))
      (i32.and (i32.ne (local.get $red_valve) (i32.const 0))
               (i32.ne (local.get $is_on) (i32.const 0))))
  )

  ;; Biome material inference (returns FloorMaterial enum code)
  (func (export "pra_ai_floor_infer_biome")
    (param $biome i32) (param $elev_ft f64) (param $moisture f64) (param $on_bridge i32) (result i32)
    (if (local.get $on_bridge) (then (return (i32.const 15))))
    (if (i32.eq (local.get $biome) (i32.const 0))
      (then (return (select (i32.const 2) (i32.const 1) (f64.ge (local.get $elev_ft) (f64.const 12.0))))))
    (if (i32.eq (local.get $biome) (i32.const 1))
      (then (return (select (i32.const 10) (i32.const 9) (f64.gt (local.get $moisture) (f64.const 0.65))))))
    (if (i32.eq (local.get $biome) (i32.const 2))
      (then (return (select (i32.const 12) (i32.const 13) (f64.lt (local.get $elev_ft) (f64.const 6.0))))))
    (if (i32.eq (local.get $biome) (i32.const 3))
      (then (return (select (i32.const 13) (i32.const 11) (f64.gt (local.get $elev_ft) (f64.const 30.0))))))
    (if (i32.eq (local.get $biome) (i32.const 4))
      (then (return (select (i32.const 17) (i32.const 16) (f64.gt (local.get $moisture) (f64.const 0.72))))))
    (if (i32.eq (local.get $biome) (i32.const 5))
      (then (return (select (i32.const 10) (i32.const 11) (f64.gt (local.get $moisture) (f64.const 0.55))))))
    (i32.const 0)
  )
)
