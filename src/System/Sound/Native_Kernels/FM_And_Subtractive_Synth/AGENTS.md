# FM_And_Subtractive_Synth — 2000% Ultra-Broad Protection Notice

This directory (`src/System/Sound/Native_Kernels/FM_And_Subtractive_Synth/`) is protected under **2000% Ultra-Broad Protection**.

## Purpose & Scientific Scope
- Implements 4-operator phase-modulation FM synthesis with 8 routing topologies and bounded operator self-feedback.
- Implements band-limited PolyBLEP anti-aliased oscillators (sine, sawtooth, pulse/square, triangle), 4-stage exponential ADSR envelopes, Cytomic Zero-Delay Feedback (ZDF) State-Variable Filters, 4-pole nonlinear resonant ladder filters, and a deterministic 16-voice polyphonic LRU allocator.
- Does NOT modify or override any protected crafted poodle vocal/bark/gallop synthesis assets.

## Invariants
- Preserve all finite-math guards, PolyBLEP residual equations, and ZDF stability bounds.
- All source files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
