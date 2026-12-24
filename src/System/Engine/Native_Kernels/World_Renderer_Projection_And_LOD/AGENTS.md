# World_Renderer_Projection_And_LOD Native Kernels — Protection Notice

## 2000% Ultra-Broad Protection & Craftsmanship Directive
This directory is part of `src/System/Engine/Native_Kernels/` for **Poodle Ride Adventure** and is protected under 2000% Ultra-Broad Protections.

### Scientific Scope
- **2.5D / 3D Camera Frustum Projection**: Exact perspective projection from world feet `(x, y, z)` into screen pixels with vertical/horizontal FOV, pitch/yaw transforms, and near-plane clipping.
- **Painter's Depth Sorting**: Deterministic back-to-front draw-order sorting (radix/merge-safe stable key comparison) for sprites, poodles, riders, and architectural columns.
- **Portrait & Landscape Viewport Layout Geometry**: Computes exact canvas rectangles for Desktop Landscape, Phone Portrait (Retro upper-landscape + Full-vertical), and Tablet Portrait (Retro upper-landscape + Full-vertical) while strictly reserving the HUD band ABOVE the canvas (v0.9.9.7 invariant).
- **Distance-Based LOD & Frustum Culling**: Computes 4-tier Level-of-Detail indices and iPadOS/mobile draw-call budget guards.

### Protection Rules
- Do NOT modify HUD placement (HUD MUST remain strictly above the canvas).
- Do NOT stub, delete, or simplify any file in this directory. All files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
