;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  (memory (export "mem") 1)

  (func (export "anninne_tail_rad") (result f64) (f64.const 0.7853981633974483))

  ;; Polynomial smooth minimum for blending anatomical ellipsoids
  (func (export "smin") (param $a f64) (param $b f64) (param $k f64) (result f64)
    (local $kk f64)
    (local $h f64)
    (local.set $kk (f64.max (f64.const 1e-5) (local.get $k)))
    (local.set $h
      (f64.div (f64.max (f64.sub (local.get $kk) (f64.abs (f64.sub (local.get $a) (local.get $b))))
                        (f64.const 0.0))
               (local.get $kk)))
    (f64.sub (f64.min (local.get $a) (local.get $b))
             (f64.mul (f64.mul (local.get $h) (local.get $h)) (f64.mul (local.get $kk) (f64.const 0.25))))
  )

  ;; Signed distance to axis-aligned ellipsoid
  (func (export "sd_ellipsoid")
    (param $px f64) (param $py f64) (param $pz f64)
    (param $rx f64) (param $ry f64) (param $rz f64) (result f64)
    (local $erx f64) (local $ery f64) (local $erz f64)
    (local $k0 f64) (local $k1 f64)
    (local.set $erx (f64.max (f64.const 1e-4) (local.get $rx)))
    (local.set $ery (f64.max (f64.const 1e-4) (local.get $ry)))
    (local.set $erz (f64.max (f64.const 1e-4) (local.get $rz)))
    (local.set $k0
      (f64.sqrt
        (f64.add (f64.mul (f64.div (local.get $px) (local.get $erx)) (f64.div (local.get $px) (local.get $erx)))
          (f64.add (f64.mul (f64.div (local.get $py) (local.get $ery)) (f64.div (local.get $py) (local.get $ery)))
                   (f64.mul (f64.div (local.get $pz) (local.get $erz)) (f64.div (local.get $pz) (local.get $erz)))))))
    (local.set $k1
      (f64.sqrt
        (f64.add
          (f64.mul (f64.div (local.get $px) (f64.mul (local.get $erx) (local.get $erx)))
                   (f64.div (local.get $px) (f64.mul (local.get $erx) (local.get $erx))))
          (f64.add
            (f64.mul (f64.div (local.get $py) (f64.mul (local.get $ery) (local.get $ery)))
                     (f64.div (local.get $py) (f64.mul (local.get $ery) (local.get $ery))))
            (f64.mul (f64.div (local.get $pz) (f64.mul (local.get $erz) (local.get $erz)))
                     (f64.div (local.get $pz) (f64.mul (local.get $erz) (local.get $erz))))))))
    (if (f64.lt (local.get $k0) (f64.const 1e-12))
      (then (return (f64.neg (f64.min (local.get $erx) (f64.min (local.get $ery) (local.get $erz)))))))
    (f64.div (f64.mul (local.get $k0) (f64.sub (local.get $k0) (f64.const 1.0)))
             (f64.max (f64.const 1e-12) (local.get $k1)))
  )
)
