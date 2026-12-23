# Protected Native Kernels — System/Keyboards_and_Controllers/Engine/Native_Kernels

## 2000% Ultra-Broad Protection Notice
All files inside `src/System/Keyboards_and_Controllers/Engine/Native_Kernels/` are protected under 2000% Ultra-Broad Craftsmanship Protections.

### Scientific Architecture
This directory houses deterministic, zero-allocation native kernels for the unified input engine:
- **64-slot lock-free SPSC ring buffer** for deterministic input event queueing (`input_arbiter_kernel.h/.c`, `input_arbiter_engine.hpp/.cpp`).
- **Input-modality debouncer & hysteresis arbiter**: automatically hides touchscreen controls when a hardware keyboard or gaming controller is connected or active, and restores touchscreen controls cleanly upon disconnect.
- **60 Hz fixed-timestep input sampler** with edge-detection (pressed / held / released) and UI-mode lock enforcement so arrow keys navigate Storybook/Inventory UI without moving the poodle.
- **Polyglot parity**: C11, C++20, C# 12, WebAssembly Text (`.wat`), Rust, Python 3, and Go implementations sharing identical mathematical invariants.

### Rules
- Do NOT stub, simplify, delete, or arbitrarily modify these kernels.
- Preserve `SPDX-License-Identifier: GPL-3.0-or-later` headers on every source file.
