# Acoustic_Modulation_And_Chorus — 2000% Ultra-Broad Protection Notice

This directory (`src/System/Sound/Native_Kernels/Acoustic_Modulation_And_Chorus/`) is protected under **2000% Ultra-Broad Protection**.

## Purpose & Scientific Scope
- Implements a 4-tap quadrature-LFO (`0°, 90°, 180°, 270°`) stereo BBD chorus & flanger with cubic fractional delay interpolation.
- Implements a 6-stage cascaded first-order allpass phaser with bounded resonant feedback and denormal sanitization.
- Implements a 12-pole Weaver/Hilbert-pair allpass analytic phase splitter for continuous single-sideband (SSB) frequency shifting.

## Invariants
- Preserve allpass pole-radius stability bounds (`|a| < 1`), quadrature LFO orthogonality, and finite-sample guards.
- All source files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
