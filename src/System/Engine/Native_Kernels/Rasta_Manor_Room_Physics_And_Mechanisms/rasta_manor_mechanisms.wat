;; SPDX-License-Identifier: GPL-3.0-or-later
;; rasta_manor_mechanisms.wat — WebAssembly Tea Room 30-40ft door & Dishwasher hydraulics
(module
  (memory (export "memory") 1)

  ;; Verify Tea Room doorway width lies strictly in [30.0, 40.0] feet
  (func (export "tea_room_door_valid") (param $width_ft f64) (result i32)
    (i32.and (f64.ge (local.get $width_ft) (f64.const 30.0))
             (f64.le (local.get $width_ft) (f64.const 40.0))))

  ;; Verify table avoids Y=200 corridor (|y - 200.0| >= radius + 12.0)
  (func (export "table_clears_y200") (param $table_y f64) (param $radius f64) (result i32)
    (f64.ge (f64.abs (f64.sub (local.get $table_y) (f64.const 200.0)))
            (f64.add (local.get $radius) (f64.const 12.0))))

  ;; Dishwasher pipe branch pressure with friction head loss
  (func (export "dishwasher_branch_psi") (param $supply_psi f64) (param $pipe_len_ft f64) (param $valve_on i32) (result f64)
    (if (i32.eqz (local.get $valve_on))
      (then (return (f64.const 0.0))))
    (f64.max (f64.const 5.0)
             (f64.sub (local.get $supply_psi) (f64.mul (f64.const 0.14) (local.get $pipe_len_ft)))))
)
