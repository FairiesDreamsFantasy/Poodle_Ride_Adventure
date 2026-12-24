;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — World Topology & Story Book Invariants Kernel (WebAssembly Text)

(module
  ;; Verify Sky Ramp Tarcist teleportation zone width is strictly 19.5 feet
  (func $tarcist_width_valid (export "tarcist_width_valid") (param $width_ft f64) (result i32)
    (f64.le (f64.abs (f64.sub (local.get $width_ft) (f64.const 19.5))) (f64.const 1e-6))
  )

  ;; Check whether a 2D point lies inside the 19.5-ft Sky Ramp Tarcist zone
  (func $tarcist_contains (export "tarcist_contains")
    (param $cx f64) (param $cy f64) (param $depth f64) (param $x f64) (param $y f64) (result i32)
    (local $hw f64) (local $hd f64)
    (if (f64.le (local.get $depth) (f64.const 0.0)) (then (return (i32.const 0))))
    (local.set $hw (f64.const 9.75)) ;; 19.5 / 2
    (local.set $hd (f64.mul (local.get $depth) (f64.const 0.5)))
    (i32.and
      (i32.and
        (f64.ge (local.get $x) (f64.sub (local.get $cx) (local.get $hw)))
        (f64.le (local.get $x) (f64.add (local.get $cx) (local.get $hw))))
      (i32.and
        (f64.ge (local.get $y) (f64.sub (local.get $cy) (local.get $hd)))
        (f64.le (local.get $y) (f64.add (local.get $cy) (local.get $hd)))))
  )

  ;; Storybook wellness Night Mode: enabled from 16:00 to 03:00
  (func $storybook_is_night_hour (export "storybook_is_night_hour") (param $hour24 i32) (result i32)
    (local $h i32)
    (local.set $h (i32.rem_s (local.get $hour24) (i32.const 24)))
    (if (i32.lt_s (local.get $h) (i32.const 0))
      (then (local.set $h (i32.add (local.get $h) (i32.const 24)))))
    (i32.or
      (i32.ge_s (local.get $h) (i32.const 16))
      (i32.lt_s (local.get $h) (i32.const 3)))
  )

  ;; Resolve poodle ID after area transition:
  ;; target==7 (DecisionZone) -> preserve active
  ;; target==8 (StoryBookCourse) -> switch to Dymond (2)
  ;; target==6 (WandasWarpHouse) from 7 or 8 -> restore prior if saved>=0
  (func $resolve_poodle_on_transition (export "resolve_poodle_on_transition")
    (param $prev_area i32) (param $target_area i32) (param $active_poodle i32) (param $saved_poodle i32)
    (result i32)
    (if (i32.eq (local.get $target_area) (i32.const 7))
      (then (return (local.get $active_poodle))))
    (if (i32.eq (local.get $target_area) (i32.const 8))
      (then (return (i32.const 2))))
    (if (i32.and
          (i32.eq (local.get $target_area) (i32.const 6))
          (i32.or (i32.eq (local.get $prev_area) (i32.const 7))
                  (i32.eq (local.get $prev_area) (i32.const 8))))
      (then
        (if (i32.ge_s (local.get $saved_poodle) (i32.const 0))
          (then (return (local.get $saved_poodle))))))
    (local.get $active_poodle)
  )
)
