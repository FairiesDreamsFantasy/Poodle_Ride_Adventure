// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Procedural Surface & Flooring Tiling Shader (GLSL ES 3.00)
// Visually synthesizes calibrated indoor/outdoor flooring materials matching the
// acoustic surface registry (ceramic tile, oak hardwood, woven rug, stone masonry, grass).

#version 300 es
precision highp float;

in vec2 vWorldFt;

uniform int uSurfaceType; // 0=CeramicTile, 1=OakHardwood, 2=WovenRug, 3=StoneMasonry, 4=MeadowGrass
uniform vec3 uPrimaryColor;
uniform vec3 uSecondaryColor;
uniform float uTileScaleFt;

out vec4 oFragColor;

float hash21(vec2 p) {
    vec2 h = fract(p * vec2(234.34, 435.345));
    h += dot(h, h + 34.23);
    return fract(h.x * h.y);
}

void main() {
    float scale = max(0.25, uTileScaleFt);
    vec2 p = vWorldFt / scale;
    vec3 col = uPrimaryColor;

    if (uSurfaceType == 0) {
        // Ceramic Tile with grout bevel
        vec2 f = fract(p);
        float grout = step(0.04, f.x) * step(0.04, f.y) * step(f.x, 0.96) * step(f.y, 0.96);
        float checker = mod(floor(p.x) + floor(p.y), 2.0);
        vec3 tileCol = mix(uPrimaryColor, uSecondaryColor, checker * 0.25);
        col = mix(uSecondaryColor * 0.45, tileCol, grout);
    } else if (uSurfaceType == 1) {
        // Oak Hardwood staggered planks + longitudinal wood grain
        float row = floor(p.y * 4.0);
        vec2 plankUv = vec2(p.x * 0.5 + mod(row, 2.0) * 0.5, p.y * 4.0);
        vec2 f = fract(plankUv);
        float seam = step(0.03, f.x) * step(0.06, f.y);
        float grain = sin(plankUv.x * 18.0 + sin(plankUv.y * 9.0) * 2.0) * 0.5 + 0.5;
        float plankTone = hash21(floor(plankUv));
        vec3 wood = mix(uPrimaryColor, uSecondaryColor, 0.25 * grain + 0.2 * plankTone);
        col = mix(uSecondaryColor * 0.4, wood, seam);
    } else if (uSurfaceType == 2) {
        // Woven Rug / Carpet cross-hatch fibers
        float warp = sin(p.x * 42.0) * 0.5 + 0.5;
        float weft = sin(p.y * 42.0) * 0.5 + 0.5;
        float weave = mix(warp, weft, 0.5);
        col = mix(uPrimaryColor, uSecondaryColor, weave * 0.35);
    } else if (uSurfaceType == 3) {
        // Stone Masonry / Slate blocks with mortar joints
        float row = floor(p.y);
        vec2 stoneUv = vec2(p.x + mod(row, 2.0) * 0.5, p.y);
        vec2 f = fract(stoneUv);
        float mortar = step(0.05, f.x) * step(0.06, f.y);
        float shade = hash21(floor(stoneUv));
        col = mix(uSecondaryColor * 0.5, mix(uPrimaryColor, uSecondaryColor, shade * 0.45), mortar);
    } else {
        // Meadow Grass organic micro-tufts
        vec2 cell = floor(p * 6.0);
        float blade = hash21(cell);
        float sway = sin(p.x * 8.0 + p.y * 5.0) * 0.5 + 0.5;
        col = mix(uPrimaryColor, uSecondaryColor, blade * 0.55 + sway * 0.15);
    }

    oFragColor = vec4(col, 1.0);
}
