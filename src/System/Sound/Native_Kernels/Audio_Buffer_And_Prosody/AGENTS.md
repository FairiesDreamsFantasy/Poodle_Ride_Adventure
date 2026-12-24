# Audio_Buffer_And_Prosody — 2000% Ultra-Broad Protection Notice

This directory (`src/System/Sound/Native_Kernels/Audio_Buffer_And_Prosody/`) is protected under **2000% Ultra-Broad Protection**.

## Purpose & Scientific Scope
- Implements a lock-free power-of-two stereo SPSC PCM ring buffer with atomic-compatible read/write indices and underrun/overrun telemetry.
- Implements a Blackman-windowed sinc & cubic Hermite sample-rate converter (`44.1 kHz <-> 48 kHz` and arbitrary playback ratios).
- Implements a 4-formant parallel Klatt-style vocal-tract resonator bank (`F1..F4`) and an iPadOS `AVSpeechSynthesizer` startup stagger & queue deduplication scheduler to guarantee crash-free speech synthesis on iPadOS/WebKit.

## Invariants
- Do NOT remove ring-buffer power-of-two bounds checks, sinc filter symmetry, or iPadOS TTS stagger guards.
- All source files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
