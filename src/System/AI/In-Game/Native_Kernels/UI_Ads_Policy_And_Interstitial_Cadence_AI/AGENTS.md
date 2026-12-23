# UI Ads Policy & Interstitial Cadence AI — Directory Protections

<!-- SPDX-License-Identifier: GPL-3.0-or-later -->

## Scope & Scientific Purpose
This directory (`src/System/AI/In-Game/Native_Kernels/UI_Ads_Policy_And_Interstitial_Cadence_AI/`) implements the deterministic interstitial ad cadence, timer state machine, and WCAG contrast verification kernels (`pra_ai_ads_*`):
1. **8-Level Interstitial Cadence Scheduler**: Triggers AI-generated interstitial breaks strictly on level boundaries `8 -> 9`, `16 -> 17`, `24 -> 25`, … (`from_level > 0 && from_level % 8 == 0 && to_level == from_level + 1`).
2. **30-Second Skip / 120-Second Auto-Continue FSM**: Tracks elapsed playback time deterministically, unlocking the "Skip Ad" action at `30.0 s` and auto-completing cleanly at `120.0 s`.
3. **Revive Zone 13 Arbiter**: Grants one clean revive-continuation gate when triggered inside Zone 13 without resetting unlocked progress.
4. **WCAG 2.1 Contrast Matcher**: Computes sRGB relative luminance and contrast ratio `>= 4.5:1` to pair readable foreground ink with any dynamic arena theme color.

## 2000% Ultra-Broad Protection Rules
- **Unique C11 Prefix**: All exported C11 symbols use `pra_ai_ads_*`.
- **Full Polyglot Parity**: All 11 language files are protected scientific crafts.
