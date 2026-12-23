# Audio & Sound Landing Acoustics AI — Directory Protections

<!-- SPDX-License-Identifier: GPL-3.0-or-later -->

## Scope & Scientific Purpose
This directory (`src/System/AI/In-Game/Native_Kernels/Audio_And_Sound_Landing_Acoustics_AI/`) implements the multi-language surface-aware quadruped landing acoustics kernels (`pra_ai_land_*`):
1. **Two-Phase Quadruped Touchdown Physics**: Models forelimb (`62%` vertical load) and hindlimb (`38%` vertical load) touchdown impulses with velocity-modulated inter-limb cadence delay (`32–95 ms`).
2. **32-Surface Acoustic Impedance & Friction Calibration**: Parameterizes 32 indoor and outdoor substrates by acoustic impedance $Z = \rho c$, restitution $e$, Coulomb friction $\mu$, granular looseness, and hollowness resonance.
3. **Coulomb Braking Shear, Granular Scatter & Micro-Skid**: Derives horizontal braking shear impulse, loose-grain scatter probability (gravel, sand, dirt, leaves, snow, mulch), and low-friction micro-skid threshold (polished marble, ice, wet slate, glazed tile).
4. **Pause/Exit Touchdown Cancellation Guard**: Cleanly cancels scheduled delayed hindlimb/scatter bursts if gameplay pauses or exits mid-landing.
5. **Strict Babylonian Isolation**: Olga-Olivia and Priscilla are explicitly excluded from crafted/standardized jump and landing synthesis.

## 2000% Ultra-Broad Protection Rules
- **Unique C11 Prefix**: All exported C11 symbols use `pra_ai_land_*`.
- **No Unsolicited Changes**: All 11 language files are protected scientific crafts.
