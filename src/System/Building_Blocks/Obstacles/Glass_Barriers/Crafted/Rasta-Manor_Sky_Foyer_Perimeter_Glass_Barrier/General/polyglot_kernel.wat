;; SPDX-License-Identifier: GPL-3.0-or-later
(module
  ;; src/System/Building_Blocks/Obstacles/Glass_Barriers/Crafted/Rasta-Manor_Sky_Foyer_Perimeter_Glass_Barrier/General — Deterministic product kernel: a * b
  (func (export "op") (param $a i32) (param $b i32) (result i32)
    (i32.mul (local.get $a) (local.get $b)))
)
