# Deterministic_ECS_And_Events Native Kernels — Protection Notice

## 2000% Ultra-Broad Protection & Craftsmanship Directive
This directory is part of `src/System/Engine/Native_Kernels/` for **Poodle Ride Adventure** and is protected under 2000% Ultra-Broad Protections.

### Scientific Scope
- **Generational-Index Sparse-Set Entity Registry**: 256-slot deterministic entity pool with 16-bit index + 16-bit generation handles preventing ABA stale-entity aliasing across area warps.
- **Component Bitmask Archetype Queries**: 64-bit component signature filtering (`TRANSFORM`, `VELOCITY`, `POODLE_TAG`, `RIDER_TAG`, `COLLIDER`, `AUDIO_EMITTER`, `PORTAL`, `LIGHT_SOURCE`, `INTERACTABLE`).
- **Deterministic Ring-Buffer Event Bus**: FIFO event queue with priority lanes, sequence numbering, and instant flush-on-area-transition support.
- **Dirty-Transform Hierarchy Propagator**: Computes world-space 2D/3D positions from parent-child hierarchies (e.g., Rider mounted on Poodle saddle while preserving Head Stability isolation).

### Protection Rules
- Do NOT stub, delete, or simplify any file in this directory. All files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
