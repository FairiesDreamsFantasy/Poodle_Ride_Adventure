;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Granular & BGM Sequencer Kernel (WebAssembly Text)
;; 960 PPQN tick rate math, off-beat swing offset, and Bjorklund Euclidean step query.

(module
  (memory (export "memory") 1)

  ;; Compute 960-PPQN ticks elapsed during $frames samples at $bpm and $fs
  (func $ppqn_ticks_for_frames (export "ppqn_ticks_for_frames")
    (param $bpm f64) (param $fs f64) (param $frames i32) (result f64)
    (f64.mul
      (f64.mul (f64.div (local.get $bpm) (f64.const 60.0)) (f64.const 960.0))
      (f64.div (f64.convert_i32_u (local.get $frames)) (local.get $fs))
    )
  )

  ;; Off-beat 16th-note swing delay in seconds
  (func $swing_delay_seconds (export "swing_delay_seconds")
    (param $bpm f64) (param $swing_ratio f64) (param $step16 i32) (result f64)
    (local $sw f64)
    (if (i32.eqz (i32.and (local.get $step16) (i32.const 1)))
      (then (return (f64.const 0.0)))
    )
    (local.set $sw (local.get $swing_ratio))
    (if (f64.lt (local.get $sw) (f64.const 0.50)) (then (local.set $sw (f64.const 0.50))))
    (if (f64.gt (local.get $sw) (f64.const 0.72)) (then (local.set $sw (f64.const 0.72))))
    (f64.mul
      (f64.sub (local.get $sw) (f64.const 0.50))
      (f64.div (f64.const 60.0) (f64.mul (local.get $bpm) (f64.const 2.0)))
    )
  )

  ;; Evaluate whether step $step_idx fires in Euclidean pattern E($pulses, $steps)
  (func $euclidean_step_hit (export "euclidean_step_hit")
    (param $pulses i32) (param $steps i32) (param $step_idx i32) (result i32)
    (local $prev_div i32)
    (local $curr_div i32)
    (if (i32.le_s (local.get $steps) (i32.const 0)) (then (return (i32.const 0))))
    (if (i32.le_s (local.get $pulses) (i32.const 0)) (then (return (i32.const 0))))
    (local.set $prev_div (i32.div_s (i32.mul (local.get $step_idx) (local.get $pulses)) (local.get $steps)))
    (local.set $curr_div (i32.div_s (i32.mul (i32.add (local.get $step_idx) (i32.const 1)) (local.get $pulses)) (local.get $steps)))
    (i32.gt_s (local.get $curr_div) (local.get $prev_div))
  )

  ;; Scale bitmask pitch-class check
  (func $scale_contains_pc (export "scale_contains_pc")
    (param $mask i32) (param $pc i32) (result i32)
    (i32.ne (i32.and (local.get $mask) (i32.shl (i32.const 1) (local.get $pc))) (i32.const 0))
  )
)
