# Voice_Mixer_And_Audio_Graph — Directory Protection Notice

SPDX-License-Identifier: GPL-3.0-or-later

This directory is protected under **2000% Ultra-Broad Protections** (`AGENTS.md` / `PROTECTIONS_NOTICES.md`).

## Purpose
Deterministic 32-bus DAG audio mixing engine, pre/post-fader peak and RMS ballistics metering, equal-power sinusoidal crossfading, hyperbolic-tangent soft-clipping bus saturation, exponential click-free parameter ramping, and iPadOS WebAudio voice-budget priority culling.

## Constraints
- Never bypass click-free exponential parameter smoothing (`tau >= 5 ms`) on master or character voice gains.
- Never allow NaN, Inf, or subnormal floats to propagate across bus sums.
- Never alter protected crafted poodle vocal signatures or mix priorities without explicit authorization.
- Keep all C11, C++20, C#, WebAssembly, Rust, Python, and Go implementations mathematically synchronized.
