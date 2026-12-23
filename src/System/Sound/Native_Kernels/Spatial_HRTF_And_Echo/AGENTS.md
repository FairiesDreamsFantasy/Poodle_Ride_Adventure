# Spatial_HRTF_And_Echo — 2000% Ultra-Broad Protection Notice

This directory (`src/System/Sound/Native_Kernels/Spatial_HRTF_And_Echo/`) is protected under **2000% Ultra-Broad Protection**.

## Purpose & Scientific Scope
- Implements an iPadOS WebKit NaN-proof 3D spatial panner (`refDistance >= 1.0`, `maxDistance >= 10000.0`, strictly guarded distance denominators so `0/0 = NaN` can never occur in CoreAudio/WebAudio).
- Implements Woodworth spherical-head Interaural Time Difference (ITD), head-shadow Interaural Level Difference (ILD), equal-power stereo panning, 5.1 and 7.1 VBAP surround speaker gain allocation, and bounded Doppler shift.
- Implements a multi-tap cubic Hermite-interpolated Dynamic Acoustic Echo processor preserving the exact protected character echo timings:
  - **Anninne-Amelia Rose Julisus**: `120 ms` primary / `250 ms` secondary bounce.
  - **Abigay Rose Kone, Dymond Daisy Qin-Reynolds, Abigail Marigold Kenyatta**: `150 ms` primary / `300 ms` secondary bounce.
- Automatically scales or bypasses echoes according to active area acoustics (foyers, gardens, porches, indoor chambers).

## Invariants
- Do NOT alter the protected `120ms/250ms` or `150ms/300ms` character echo delay constants or NaN-proof spatial guards.
- All source files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
