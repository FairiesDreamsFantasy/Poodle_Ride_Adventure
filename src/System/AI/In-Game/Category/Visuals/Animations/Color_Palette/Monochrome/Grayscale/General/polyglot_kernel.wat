;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; src/System/AI/In-Game/Category/Visuals/Animations/Color_Palette/Monochrome/Grayscale/General — Deterministic product kernel: a * b
  (func (export "op") (param $a i32) (param $b i32) (result i32)
    (i32.mul (local.get $a) (local.get $b)))
)
