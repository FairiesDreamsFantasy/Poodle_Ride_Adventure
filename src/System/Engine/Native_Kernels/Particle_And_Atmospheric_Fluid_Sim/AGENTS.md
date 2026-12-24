# Particle_And_Atmospheric_Fluid_Sim Native Kernels — Protection Notice

## 2000% Ultra-Broad Protection & Craftsmanship Directive
This directory is part of `src/System/Engine/Native_Kernels/` for **Poodle Ride Adventure** and is protected under 2000% Ultra-Broad Protections.

### Scientific Scope
- **Bounded-Pool Atmospheric Particle Integrator**: Fixed-capacity 256-particle ring pool (zero dynamic allocations for iPadOS RAM stability) simulating hoof/paw dust motes, garden pollen, rain streaks, tea-room steam wisps, and Sky Ramp shimmer motes using semi-implicit Euler drag + buoyancy.
- **2D Curl-Noise / Vortex Wind Field**: Deterministic divergence-free analytical wind velocity field with gust modulation for outdoor gardens, porches, and rugged play fields.
- **Surface-Splash Particle Emitter**: Scales burst counts and upward impulse based on landing vertical speed and surface material (e.g., water puddles, grass, gravel, stone).

### Protection Rules
- Do NOT allocate unbounded particle arrays; preserve fixed-pool iPadOS RAM ceilings.
- All files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
