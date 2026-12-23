# Surround_Ambisonics_And_FFT — 2000% Ultra-Broad Protection Notice

This directory (`src/System/Sound/Native_Kernels/Surround_Ambisonics_And_FFT/`) is protected under **2000% Ultra-Broad Protection**.

## Purpose & Scientific Scope
- Implements an iterative radix-2 Cooley-Tukey FFT and inverse FFT (`N` power of 2 up to `4096`) with bit-reversal permutation and exact twiddle recurrence.
- Implements Hann, Hamming, Blackman-Harris, and Flat-Top spectral analysis windows, plus real-time spectral feature extraction (spectral centroid, spectral spread, spectral flatness / Wiener entropy, spectral rolloff 85%, and spectral flux).
- Implements 1st-order ACN/SN3D B-format Ambisonics (`W, Y, Z, X`) encoder, 3D yaw/pitch/roll soundfield rotation matrix, and max-rE / basic virtual loudspeaker array decoders for Stereo, Quad, 5.1, and Octagonal rings.

## Invariants
- Preserve exact SN3D normalization constants, radix-2 butterfly indexing, and finite-value guards.
- All source files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
