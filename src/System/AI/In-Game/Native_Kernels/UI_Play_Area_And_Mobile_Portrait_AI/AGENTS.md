# UI Play Area & Mobile Portrait AI — Directory Protections

<!-- SPDX-License-Identifier: GPL-3.0-or-later -->

## Scope & Scientific Purpose
This directory (`src/System/AI/In-Game/Native_Kernels/UI_Play_Area_And_Mobile_Portrait_AI/`) implements viewport classification, portrait layout geometry, and touch-deck arbitration (`pra_ai_portrait_*`):
1. **Viewport & Device Class Classifier**: Cleanly separates Landscape (`width >= height`), Phone Portrait (`width < height && width < 600 px`), and Tablet Portrait (`width < height && width >= 600 px`).
2. **Retro-Upper-Landscape & Full-Vertical Canvas Solver**: Computes exact non-scrolling pixel budgets for both portrait modes (retro handheld upper-landscape viewport vs. full-vertical viewport) with **zero speaker-grill elements**.
3. **Version 0.9.9.7 HUD-Above-Canvas Invariant**: Mathematically verifies `hud_bottom_y <= canvas_top_y` for every solved layout; placing HUD below canvas is strictly rejected.
4. **Hardware Keyboard / Controller ↔ Touchscreen Visibility Arbiter**: Automatically hides touchscreen controls whenever a hardware keyboard or gamepad is active/connected, and restores them when disconnected (preserving clean iPad keyboard testing).

## 2000% Ultra-Broad Protection Rules
- **Unique C11 Prefix**: All exported C11 symbols use `pra_ai_portrait_*`.
- **Full Polyglot Parity**: All 11 language files are protected scientific crafts.
