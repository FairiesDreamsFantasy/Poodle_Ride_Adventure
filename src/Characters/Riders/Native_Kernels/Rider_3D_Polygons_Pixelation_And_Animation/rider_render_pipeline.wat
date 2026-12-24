;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Rider 3D Projection, Pixel-Grid Quantization & Triangle Area Kernel

  (func $fmax (param $a f64) (param $b f64) (result f64)
    (if (result f64) (f64.ge (local.get $a) (local.get $b))
      (then (local.get $a))
      (else (local.get $b))
    )
  )

  (func (export "pra_rdr_render_quantize_px")
    (param $val f64)
    (param $grid f64)
    (result f64)
    (local $g f64)
    (local.set $g (call $fmax (f64.const 1.0) (local.get $grid)))
    (f64.mul
      (f64.floor (f64.add (f64.div (local.get $val) (local.get $g)) (f64.const 0.5)))
      (local.get $g)
    )
  )

  (func (export "pra_rdr_render_project_screen_x")
    (param $vx f64)
    (param $vz f64)
    (param $focal_px f64)
    (param $center_x f64)
    (result f64)
    (local $f f64)
    (if (result f64) (f64.le (local.get $vz) (f64.const 0.1))
      (then (local.get $center_x))
      (else
        (local.set $f (call $fmax (f64.const 50.0) (local.get $focal_px)))
        (f64.add (local.get $center_x) (f64.mul (f64.div (local.get $vx) (local.get $vz)) (local.get $f)))
      )
    )
  )

  (func (export "pra_rdr_render_tri_signed_area")
    (param $x0 f64) (param $y0 f64)
    (param $x1 f64) (param $y1 f64)
    (param $x2 f64) (param $y2 f64)
    (result f64)
    (local $cross f64)
    (local.set $cross
      (f64.sub
        (f64.mul (f64.sub (local.get $x1) (local.get $x0)) (f64.sub (local.get $y2) (local.get $y0)))
        (f64.mul (f64.sub (local.get $y1) (local.get $y0)) (f64.sub (local.get $x2) (local.get $x0)))
      )
    )
    (f64.mul (f64.const 0.5) (local.get $cross))
  )

  (func (export "pra_rdr_render_philip_category") (result i32)
    ;; Preserved as 1 = UNCATEGORIZED_PRESERVED
    (i32.const 1)
  )
)
