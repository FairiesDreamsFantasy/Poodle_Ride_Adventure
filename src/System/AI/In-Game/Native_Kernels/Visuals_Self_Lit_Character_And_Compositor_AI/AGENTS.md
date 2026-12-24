# Visuals Self-Lit Character & Compositor AI — Directory Protections

<!-- SPDX-License-Identifier: GPL-3.0-or-later -->

## Scope & Scientific Purpose
This directory (`src/System/AI/In-Game/Native_Kernels/Visuals_Self_Lit_Character_And_Compositor_AI/`) implements the 3-stage render compositor & circadian wellness color pipeline (`pra_ai_comp_*`):
1. **3-Stage Self-Lit Character Compositor**: Strictly separates Stage 1 (world geometry & terrain), Stage 2 (ambient time-of-day / room darkness shading), and Stage 3 (self-lit poodles & riders at invariant `1.0` brightness, zero ambient tint contamination).
2. **Circadian Blue-Light Attenuation Matrix (`16:00–03:00`)**: Applies calibrated warm spectral gain `(R=1.00, G=0.92, B=0.74)` during wellness Night Mode hours without crushing legibility.
3. **O(1) Tiled Pixelation & Retro Scanline Pass Scheduler**: Computes integer pixel block sizes and scanline alpha bounds aligned to viewport DPI without causing subpixel shimmer or GPU readback stalls.

## 2000% Ultra-Broad Protection Rules
- **Unique C11 Prefix**: All exported C11 symbols use `pra_ai_comp_*`.
- **Full Polyglot Parity**: All 11 language files are protected scientific crafts.
