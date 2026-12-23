# Visuals LOD & VRAM Budget AI — Directory Protections

<!-- SPDX-License-Identifier: GPL-3.0-or-later -->

## Scope & Scientific Purpose
This directory (`src/System/AI/In-Game/Native_Kernels/Visuals_LOD_And_VRAM_Budget_AI/`) implements iPadOS/Safari VRAM budgeting, PID frame-time governance, and 4-tier LOD hysteresis (`pra_ai_vram_*`):
1. **iPadOS WebKit Backing-Store Clamper**: Enforces `<= 1200 x 800` logical backing resolution at `DPR = 1.0` (`<= 3.84 MB` per RGBA8 surface) to prevent WebKit Jetsam crashes on memory-constrained tablets.
2. **Frame-Time PID Quality Governor**: Discrete Proportional-Integral-Derivative controller with anti-windup clamping around the `16.67 ms` (`60 FPS`) frame budget.
3. **4-Tier LOD Hysteresis State Machine**: Transitions smoothly between Ultra (0), High (1), Medium (2), and Eco (3) detail tiers with asymmetric up/down dwell counters to eliminate quality flicker.
4. **Texture & Canvas Surface VRAM Ledger**: Exact RGBA8/mipmap byte estimator verifying total GPU backing-store usage stays within the hardware cap.

## 2000% Ultra-Broad Protection Rules
- **Unique C11 Prefix**: All exported C11 symbols use `pra_ai_vram_*`.
- **Full Polyglot Parity**: All 11 language files are protected scientific crafts.
