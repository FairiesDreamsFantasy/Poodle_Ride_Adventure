# Protection Notice: System/DOM/Native_Kernels

This directory holds the equation-driven native C11, C++20, C#, Rust, Go, Python, and WebAssembly kernels for `System/DOM/` (viewport `100dvh` safe-area layout budgets, HUD-above-canvas enforcement, ARIA live-region throttle queues, focus-trap cyclic navigation, and deterministic 60 Hz frame-budget watchdogs).

## 2000% Ultra-Broad Protection Rules
- All files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
- HUD placement invariants (strictly ABOVE canvas per v0.9.9.7 specification) must never be weakened.
- Zero unsolicited refactoring, stubbing, or deletion.
