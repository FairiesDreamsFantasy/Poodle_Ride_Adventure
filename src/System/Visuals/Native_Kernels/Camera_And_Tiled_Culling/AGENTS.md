# Protected Native Kernels — System/Visuals/Native_Kernels/Camera_And_Tiled_Culling

## 2000% Ultra-Broad Protection Notice
All files inside `src/System/Visuals/Native_Kernels/Camera_And_Tiled_Culling/` are protected under 2000% Ultra-Broad Craftsmanship Protections.

### Scientific Architecture
- **Critically-Damped Spring Camera Follow**: Exact analytical closed-form critically-damped oscillator (`zeta = 1.0`) for smooth, overshoot-free camera tracking across all framerates.
- **O(1) Architectural Tile Frustum Culling**: Computes exact visible `[minTileX..maxTileX, minTileY..maxTileY]` bounds for large spaces (4000-ft porches, Rasta-Manor Foyer with 19.5-ft Sky Ramp, Tea Room, and Garden pathways).
- **AABB & Circle Frustum Visibility Tests**: Fast zero-allocation culling preserving smooth 60 FPS on iPadOS and mobile browsers.
- **Portrait Mode Camera Framing**: Computes zoom scale for Retro Upper-Landscape vs. Full-Vertical portrait viewports.
