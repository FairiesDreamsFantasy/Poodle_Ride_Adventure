;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; src/System/AI/In-Game/Category/Animal/Poodle/Crafted/Anninne-Amelia_Rose_Julisus/General — 60Hz Frame Accumulator Kernel: a * 60 + b
  (func (export "op") (param $a i32) (param $b i32) (result i32)
    (i32.add (i32.mul (local.get $a) (i32.const 60)) (local.get $b)))
)
