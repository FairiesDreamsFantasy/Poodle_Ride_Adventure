;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — Eyring-Norris-Knudsen Reverb & BIBO Safety Kernel (WebAssembly Text)
;; Computes room volume, surface area, mean absorption, Room Constant, Critical Distance,
;; wet/dry balance, dry-zone bypass, and BIBO-clamped comb/allpass ticks in linear memory.

(module
  (memory (export "memory") 2)

  ;; Linear memory map (first page = params/state, second page = comb/allpass ring scratch)
  ;; 0x0000 : f64 volume_m3
  ;; 0x0008 : f64 surface_area_m2
  ;; 0x0010 : f64 mean_absorption
  ;; 0x0018 : f64 room_constant_m2
  ;; 0x0020 : f64 critical_distance_m
  ;; 0x0028 : f64 wet_gain
  ;; 0x0030 : f64 dry_gain
  ;; 0x0038 : f32 comb_lp_state

  (func $clamp_f64 (param $v f64) (param $lo f64) (param $hi f64) (result f64)
    (if (f64.ne (local.get $v) (local.get $v))
      (then (return (local.get $lo)))
    )
    (f64.min (local.get $hi) (f64.max (local.get $lo) (local.get $v)))
  )

  ;; Fast natural log approximation for (1 - alpha) via atanh series (valid for alpha in [0.01..0.95])
  (func $ln_one_minus (param $alpha f64) (result f64)
    (local $x f64)
    (local $y f64)
    (local $y2 f64)
    (local $sum f64)
    (local.set $x (f64.sub (f64.const 1.0) (call $clamp_f64 (local.get $alpha) (f64.const 0.01) (f64.const 0.98))))
    ;; ln(x) = 2 * (y + y^3/3 + y^5/5 + y^7/7 + y^9/9), y = (x - 1)/(x + 1)
    (local.set $y (f64.div (f64.sub (local.get $x) (f64.const 1.0)) (f64.add (local.get $x) (f64.const 1.0))))
    (local.set $y2 (f64.mul (local.get $y) (local.get $y)))
    (local.set $sum (local.get $y))
    (local.set $y (f64.mul (local.get $y) (local.get $y2)))
    (local.set $sum (f64.add (local.get $sum) (f64.div (local.get $y) (f64.const 3.0))))
    (local.set $y (f64.mul (local.get $y) (local.get $y2)))
    (local.set $sum (f64.add (local.get $sum) (f64.div (local.get $y) (f64.const 5.0))))
    (local.set $y (f64.mul (local.get $y) (local.get $y2)))
    (local.set $sum (f64.add (local.get $sum) (f64.div (local.get $y) (f64.const 7.0))))
    (local.set $y (f64.mul (local.get $y) (local.get $y2)))
    (local.set $sum (f64.add (local.get $sum) (f64.div (local.get $y) (f64.const 9.0))))
    (f64.mul (f64.const 2.0) (local.get $sum))
  )

  ;; Derives Eyring-Norris RT60 directly from room dimensions (ft) and surface alphas
  ;; enclosure: 0=Indoor, 1=OpenPorch, 2=Archway, 3=MeditationHall, 4=OutdoorCourtyard
  (func (export "derive_eyring_rt60")
    (param $w_ft f64) (param $l_ft f64) (param $h_ft f64)
    (param $a_floor f64) (param $a_ceil f64) (param $a_wall f64)
    (param $m_air f64) (param $listener_m f64) (param $enclosure i32)
    (result f64)
    (local $wm f64) (local $lm f64) (local $hm f64)
    (local $vol f64) (local $s_floor f64) (local $s_walls f64) (local $s_total f64)
    (local $af f64) (local $ac f64) (local $aw f64)
    (local $alpha_bar f64) (local $denom f64) (local $rt60 f64)
    (local $room_const f64) (local $dc f64) (local $r2 f64) (local $wet f64)

    (local.set $wm (f64.mul (call $clamp_f64 (local.get $w_ft) (f64.const 4.0) (f64.const 5000.0)) (f64.const 0.3048)))
    (local.set $lm (f64.mul (call $clamp_f64 (local.get $l_ft) (f64.const 4.0) (f64.const 5000.0)) (f64.const 0.3048)))
    (local.set $hm (f64.mul (call $clamp_f64 (local.get $h_ft) (f64.const 7.0) (f64.const 200.0)) (f64.const 0.3048)))

    (local.set $vol (f64.mul (f64.mul (local.get $wm) (local.get $lm)) (local.get $hm)))
    (local.set $s_floor (f64.mul (local.get $wm) (local.get $lm)))
    (local.set $s_walls (f64.mul (f64.const 2.0) (f64.mul (f64.add (local.get $wm) (local.get $lm)) (local.get $hm))))
    (local.set $s_total (f64.add (f64.mul (f64.const 2.0) (local.get $s_floor)) (local.get $s_walls)))

    (local.set $af (call $clamp_f64 (local.get $a_floor) (f64.const 0.01) (f64.const 0.99)))
    (local.set $ac (call $clamp_f64 (local.get $a_ceil) (f64.const 0.01) (f64.const 0.99)))
    (local.set $aw (call $clamp_f64 (local.get $a_wall) (f64.const 0.01) (f64.const 0.99)))

    (if (i32.eq (local.get $enclosure) (i32.const 4))
      (then
        (local.set $ac (f64.const 0.99))
        (local.set $aw (call $clamp_f64 (f64.add (local.get $aw) (f64.const 0.55)) (f64.const 0.65) (f64.const 0.98)))
      )
    )

    (local.set $alpha_bar
      (call $clamp_f64
        (f64.div
          (f64.add
            (f64.add (f64.mul (local.get $s_floor) (local.get $af)) (f64.mul (local.get $s_floor) (local.get $ac)))
            (f64.mul (local.get $s_walls) (local.get $aw))
          )
          (local.get $s_total)
        )
        (f64.const 0.015)
        (f64.const 0.985)
      )
    )

    (f64.store (i32.const 0) (local.get $vol))
    (f64.store (i32.const 8) (local.get $s_total))
    (f64.store (i32.const 16) (local.get $alpha_bar))

    ;; Dry zones: OpenPorch(1), Archway(2), MeditationHall(3)
    (if (i32.and (i32.ge_s (local.get $enclosure) (i32.const 1)) (i32.le_s (local.get $enclosure) (i32.const 3)))
      (then
        (f64.store (i32.const 40) (f64.const 0.0))
        (f64.store (i32.const 48) (f64.const 1.0))
        (return (f64.const 0.0))
      )
    )

    (local.set $denom
      (f64.add
        (f64.mul (f64.neg (local.get $s_total)) (call $ln_one_minus (local.get $alpha_bar)))
        (f64.mul (f64.const 4.0) (f64.mul (local.get $m_air) (local.get $vol)))
      )
    )
    (local.set $rt60 (call $clamp_f64 (f64.div (f64.mul (f64.const 0.161) (local.get $vol)) (local.get $denom)) (f64.const 0.08) (f64.const 6.5)))

    (local.set $room_const (f64.div (f64.mul (local.get $s_total) (local.get $alpha_bar)) (f64.sub (f64.const 1.0) (local.get $alpha_bar))))
    (local.set $dc (f64.mul (f64.const 0.141) (f64.sqrt (f64.mul (f64.const 1.6) (local.get $room_const)))))
    (local.set $r2 (f64.mul (local.get $listener_m) (local.get $listener_m)))
    (local.set $wet
      (call $clamp_f64
        (f64.add (f64.const 0.10) (f64.mul (f64.const 0.48) (f64.div (local.get $r2) (f64.add (f64.mul (local.get $dc) (local.get $dc)) (local.get $r2)))))
        (f64.const 0.04)
        (f64.const 0.58)
      )
    )

    (if (i32.eq (local.get $enclosure) (i32.const 4))
      (then
        (local.set $wet (f64.mul (local.get $wet) (f64.const 0.28)))
        (local.set $rt60 (call $clamp_f64 (f64.mul (local.get $rt60) (f64.const 0.45)) (f64.const 0.08) (f64.const 0.85)))
      )
    )

    (f64.store (i32.const 24) (local.get $room_const))
    (f64.store (i32.const 32) (local.get $dc))
    (f64.store (i32.const 40) (local.get $wet))
    (f64.store (i32.const 48) (f64.sqrt (f64.sub (f64.const 1.0) (f64.mul (f64.const 0.5) (f64.mul (local.get $wet) (local.get $wet))))))
    (local.get $rt60)
  )

  (func (export "get_wet_gain") (result f64) (f64.load (i32.const 40)))
  (func (export "get_dry_gain") (result f64) (f64.load (i32.const 48)))
  (func (export "get_critical_distance_m") (result f64) (f64.load (i32.const 32)))
)
