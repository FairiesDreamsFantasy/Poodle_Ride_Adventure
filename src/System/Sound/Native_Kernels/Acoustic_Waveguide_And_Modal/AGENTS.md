# Acoustic_Waveguide_And_Modal — 2000% Ultra-Broad Protection Notice

This directory (`src/System/Sound/Native_Kernels/Acoustic_Waveguide_And_Modal/`) is protected under **2000% Ultra-Broad Protection**.

## Purpose & Scientific Scope
- Implements extended Karplus-Strong digital waveguide strings with first-order Thiran allpass fractional-delay tuning, frequency-dependent stiffness dispersion, and pick-position comb filtering.
- Implements Kelly-Lochbaum acoustic tube scattering junctions (`k_i = (A_i - A_{i+1}) / (A_i + A_{i+1})`) for cylindrical/conical air-column resonance modeling.
- Implements a 2D Finite-Difference Time-Domain (FDTD) damped acoustic membrane/plate wave equation solver enforcing the Courant–Friedrichs–Lewy (CFL) numerical stability invariant ($\lambda \le 1 / \sqrt{2}$).

## Invariants
- Never violate CFL stability bounds or Thiran allpass pole-radius bounds.
- All source files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
