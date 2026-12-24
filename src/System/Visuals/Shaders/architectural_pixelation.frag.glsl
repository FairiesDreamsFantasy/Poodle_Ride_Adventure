// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — O(1) Architectural Pixelation & Scanline Shader (GLSL ES 3.00)
// Implements integer pixel-grid quantization, tiled architectural grain, and gentle scanline modulation.

#version 300 es
precision highp float;

in vec2 vUv;

uniform sampler2D uSceneTex;
uniform vec2 uViewportPx;
uniform float uPixelCellSize;
uniform float uScanlineIntensity;
uniform float uSubpixelDither;

out vec4 oFragColor;

float bayer4x4(vec2 coord) {
    ivec2 p = ivec2(mod(coord, 4.0));
    int index = p.y * 4 + p.x;
    const float m[16] = float[16](
        0.0 / 16.0,  8.0 / 16.0,  2.0 / 16.0, 10.0 / 16.0,
       12.0 / 16.0,  4.0 / 16.0, 14.0 / 16.0,  6.0 / 16.0,
        3.0 / 16.0, 11.0 / 16.0,  1.0 / 16.0,  9.0 / 16.0,
       15.0 / 16.0,  7.0 / 16.0, 13.0 / 16.0,  5.0 / 16.0
    );
    return m[index] - 0.5;
}

void main() {
    float cell = max(1.0, uPixelCellSize);
    vec2 gridCount = max(vec2(1.0), floor(uViewportPx / cell));
    vec2 snappedUv = (floor(vUv * gridCount) + 0.5) / gridCount;

    vec4 baseSample = texture(uSceneTex, snappedUv);
    vec2 pixelPos = vUv * uViewportPx;

    // Gentle O(1) architectural scanline modulation
    float scanPhase = sin(pixelPos.y * 3.14159265 / cell);
    float scanAtten = 1.0 - clamp(uScanlineIntensity, 0.0, 0.35) * (0.5 - 0.5 * scanPhase);

    // Ordered Bayer 4x4 micro-dither prevents banding on 8-bit displays
    float dither = bayer4x4(floor(pixelPos / cell)) * clamp(uSubpixelDither, 0.0, 0.04);
    vec3 color = clamp(baseSample.rgb * scanAtten + vec3(dither), 0.0, 1.0);

    oFragColor = vec4(color, baseSample.a);
}
