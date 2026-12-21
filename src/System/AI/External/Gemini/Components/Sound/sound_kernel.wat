;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; Components/Sound Acoustic Delay Blend Kernel: (direct * 3 + reflected) / 4
  (func (export "op") (param $d i32) (param $r i32) (result i32)
    (i32.div_s
      (i32.add (i32.mul (local.get $d) (i32.const 3)) (local.get $r))
      (i32.const 4)))
)
