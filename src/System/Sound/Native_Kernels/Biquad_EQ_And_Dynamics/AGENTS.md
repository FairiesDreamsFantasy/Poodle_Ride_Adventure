# Biquad_EQ_And_Dynamics — 2000% Ultra-Broad Protection Notice

This directory (`src/System/Sound/Native_Kernels/Biquad_EQ_And_Dynamics/`) is protected under **2000% Ultra-Broad Protection**.

## Purpose & Scientific Scope
- Implements all 8 Robert Bristow-Johnson (RBJ) Audio EQ Cookbook second-order IIR biquad filters (`LPF`, `HPF`, `BPF_CSG`, `BPF_CZPG`, `Notch`, `Allpass`, `PeakingEQ`, `LowShelf`, `HighShelf`) in transposed Direct Form II with denormal & NaN sanitization.
- Implements a 10-band ISO octave graphic/parametric EQ cascade (`31.5 Hz` through `16 kHz`), exact complex frequency-response Bode magnitude (dB) and phase (radians) analyzer, soft-knee feed-forward dynamics compressor/brickwall limiter, ITU-R BS.1770-4 K-weighting LUFS loudness estimator, and first-order DC blocker.
- Provides iPadOS CoreAudio finite-sample safety guarantees so non-finite floating-point states can never poison the audio graph.

## Invariants
- Do NOT stub, delete, or alter filter coefficient stability clamps or finite sanitizers.
- All source files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
