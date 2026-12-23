;; SPDX-License-Identifier: GPL-3.0-or-later
;; hardware_virt_boot_verifier.wat — WebAssembly canvas RAM & Zero-Fallback checks
(module
  (memory (export "memory") 1)

  ;; Estimate RGBA8 canvas backing-store RAM in megabytes
  (func (export "canvas_ram_mb")
    (param $w f64) (param $h f64) (param $dpr f64) (param $buffers f64)
    (result f64)
    (f64.div
      (f64.mul
        (f64.mul (f64.mul (local.get $w) (local.get $dpr))
                 (f64.mul (local.get $h) (local.get $dpr)))
        (f64.mul (f64.const 4.0) (local.get $buffers)))
      (f64.const 1048576.0)))

  ;; Zero-Fallback bark route lookup: 1=BOW, 2=Classic_A, 9=Babylonian, 0=FORBIDDEN
  (func (export "bark_route_for_id") (param $id i32) (result i32)
    (if (i32.and (i32.ge_s (local.get $id) (i32.const 1)) (i32.le_s (local.get $id) (i32.const 4)))
      (then (return (i32.const 1))))
    (if (i32.eq (local.get $id) (i32.const 5))
      (then (return (i32.const 2))))
    (if (i32.or (i32.eq (local.get $id) (i32.const 90)) (i32.eq (local.get $id) (i32.const 91)))
      (then (return (i32.const 9))))
    (i32.const 0))
)
