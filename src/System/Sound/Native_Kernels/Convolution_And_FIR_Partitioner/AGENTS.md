# Convolution_And_FIR_Partitioner — 2000% Ultra-Broad Protection Notice

This directory (`src/System/Sound/Native_Kernels/Convolution_And_FIR_Partitioner/`) is protected under **2000% Ultra-Broad Protection**.

## Purpose & Scientific Scope
- Implements real-time FIR direct convolution and uniform partitioned block convolution with zero-latency first-block scheduling.
- Implements an Allen-Berkley 3D Image-Source Method (ISM) early-reflection impulse response generator for rectangular architectural rooms (foyers, hallways, tea rooms, chambers) using exact wall absorption coefficients and inverse-distance spherical spreading.
- Implements Kaiser-windowed FIR lowpass/highpass/bandpass linear-phase filter design via modified Bessel function $I_0(x)$.

## Invariants
- Preserve exact Allen-Berkley image-source coordinates, $I_0(x)$ Bessel convergence, and impulse normalization.
- All source files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
