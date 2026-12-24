;; SPDX-License-Identifier: GPL-3.0-or-later
;; world_projection_lod.wat — WebAssembly perspective scaling, LOD, and DPR budget
(module
  (memory (export "memory") 1)

  ;; Compute perspective pixels-per-foot scale: focal_px / depth_ft
  (func (export "perspective_scale")
    (param $focal_px f64) (param $depth_ft f64) (param $near_ft f64)
    (result f64)
    (if (f64.lt (local.get $depth_ft) (local.get $near_ft))
      (then (return (f64.const 0.0))))
    (f64.div (local.get $focal_px) (local.get $depth_ft)))

  ;; Evaluate 4-tier LOD index (0=Ultra, 1=High, 2=Medium, 3=Low, 4=Culled)
  (func (export "lod_tier")
    (param $dist f64) (param $u f64) (param $h f64) (param $m f64) (param $l f64) (param $scale f64)
    (result i32)
    (if (f64.le (local.get $dist) (f64.mul (local.get $u) (local.get $scale)))
      (then (return (i32.const 0))))
    (if (f64.le (local.get $dist) (f64.mul (local.get $h) (local.get $scale)))
      (then (return (i32.const 1))))
    (if (f64.le (local.get $dist) (f64.mul (local.get $m) (local.get $scale)))
      (then (return (i32.const 2))))
    (if (f64.le (local.get $dist) (f64.mul (local.get $l) (local.get $scale)))
      (then (return (i32.const 3))))
    (i32.const 4))

  ;; Compute iPadOS/mobile safe DPR given max megapixel budget
  (func (export "dpr_budget")
    (param $device_dpr f64) (param $w f64) (param $h f64) (param $max_mp f64)
    (result f64)
    (local $max_dpr f64)
    (local $chosen f64)
    (local.set $max_dpr
      (f64.sqrt (f64.div (f64.mul (local.get $max_mp) (f64.const 1000000.0))
                         (f64.max (f64.const 1.0) (f64.mul (local.get $w) (local.get $h))))))
    (local.set $chosen (f64.min (local.get $device_dpr) (local.get $max_dpr)))
    (f64.min (f64.const 2.0) (f64.max (f64.const 0.75) (local.get $chosen))))
)
