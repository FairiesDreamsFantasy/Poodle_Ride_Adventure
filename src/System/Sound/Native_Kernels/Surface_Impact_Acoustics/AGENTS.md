# Surface_Impact_Acoustics — 2000% Ultra-Broad Protection Notice

This directory (`src/System/Sound/Native_Kernels/Surface_Impact_Acoustics/`) is protected under **2000% Ultra-Broad Protection**.

## Purpose & Scientific Scope
- Implements first-principles SI constitutive physics for all 32 indoor and outdoor surface substrates (`marble`, `hardwood`, `ceramic_tile`, `linoleum`, `carpet`, `terrazzo`, `slate`, `concrete`, `brick`, `glass`, `metal_grate`, `steel_deck`, `rubber_mat`, `cork`, `bamboo`, `tatami`, `grass`, `gravel`, `sand`, `dirt`, `mulch`, `soil`, `snow`, `ice`, `cobblestone`, `asphalt`, `wood_deck`, `stone_paver`, `mud`, `moss`, `wet_stone`, `shallow_water`).
- Computes acoustic impedance $Z = \rho c_L$, boundary energy transmission $T = \frac{4 Z_1 Z_2}{(Z_1 + Z_2)^2}$, Hertzian contact pulse duration $\tau_c$, 4-mode damped modal body resonator parameters, two-phase quadruped landing distribution (~62% forelimb followed by ~38% hindlimb), Coulomb braking shear, micro-skid synthesis, and granular scatter envelopes.
- Strictly enforces **Babylonian Character Isolation**: Olga-Olivia and Priscilla MUST NOT share crafted quadruped landing, jump, or gallop synthesis logic.

## Invariants
- Do NOT stub, delete, simplify, or bypass SI material physics constants or Babylonian isolation guards.
- All files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
