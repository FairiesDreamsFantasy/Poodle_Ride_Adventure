# Protected GPU Shaders — System/Visuals/Shaders

## 2000% Ultra-Broad Protection Notice
All GLSL ES 3.00 (`.glsl`) and WebGPU (`.wgsl`) shaders in `src/System/Visuals/Shaders/` are protected under 2000% Ultra-Broad Craftsmanship Protections.

### Scientific Architecture
- `poodle_spherical_projection.*`: 3D spherical projection, Blinn-Phong + Fresnel warm/dry nose mirror-shine BRDF, and distance fog.
- `architectural_pixelation.*`: O(1) tiled scanline and integer pixel-grid architectural shading.
- `night_mode_blue_light.*`: Circadian 16:00–03:00 blue-light spectral attenuation preserving WCAG 2.1 luminance contrast.
- `portrait_retro_viewport.*`: Portrait mobile/tablet Retro Upper-Landscape and Full-Vertical viewport resampling.
- `surface_flooring_tiling.*`: Procedural physically grounded flooring synthesis (ceramic tile, oak hardwood, woven carpet, stone masonry, garden grass).

### Rules
- Preserve `SPDX-License-Identifier: GPL-3.0-or-later` headers on every shader file.
- Do NOT stub, simplify, delete, or arbitrarily modify these shaders.
