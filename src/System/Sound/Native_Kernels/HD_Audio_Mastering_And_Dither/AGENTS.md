# HD_Audio_Mastering_And_Dither — 2000% Ultra-Broad Protection Notice

This directory (`src/System/Sound/Native_Kernels/HD_Audio_Mastering_And_Dither/`) is protected under **2000% Ultra-Broad Protection**.

## Purpose & Scientific Scope
- Implements TPDF (Triangular Probability Density Function) dithering and 2nd-order psychoacoustic error-feedback noise shaping for 16-bit and 24-bit HD PCM quantization.
- Implements a 4x polyphase FIR oversampled True-Peak (`dBTP`) inter-sample peak detector compliant with ITU-R BS.1770 mastering discipline.
- Implements a Mid/Side (`M/S`) stereo width matrix, phase-coherent bass mono-maker, and real-time stereo phase-correlation (`r in [-1, +1]`) & crest-factor meter.

## Invariants
- Preserve TPDF zero-mean triangular distribution, polyphase true-peak taps, and M/S energy conservation.
- All source files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
