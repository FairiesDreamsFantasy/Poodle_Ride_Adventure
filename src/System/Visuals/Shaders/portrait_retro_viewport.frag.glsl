// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Portrait Retro/Vertical Viewport Resampler (GLSL ES 3.00)
// Crisp aspect-preserving Lanczos-inspired sharp bilinear filter for Phone & Tablet portraits.

#version 300 es
precision highp float;

in vec2 vUv;

uniform sampler2D uPlayfieldTex;
uniform vec2 uSourceSizePx;
uniform vec2 uTargetSizePx;
uniform float uRetroMode; // 1.0 = Retro Upper-Landscape bezel clarity; 0.0 = Full-Vertical

out vec4 oFragColor;

vec2 sharpTexelUv(vec2 uv, vec2 texSize, vec2 outSize) {
    vec2 texel = uv * texSize;
    vec2 scale = max(vec2(1.0), floor(outSize / texSize));
    vec2 fracPart = fract(texel);
    vec2 region = clamp(fracPart * scale, 0.0, 0.5) +
                  clamp((fracPart - 1.0) * scale + 0.5, 0.0, 0.5);
    return (floor(texel) + region) / texSize;
}

void main() {
    vec2 sampledUv = sharpTexelUv(vUv, max(uSourceSizePx, vec2(1.0)), max(uTargetSizePx, vec2(1.0)));
    vec4 col = texture(uPlayfieldTex, sampledUv);

    if (uRetroMode > 0.5) {
        // Subtle handheld LCD pixel border contrast without speaker grills or distortion
        vec2 edgeDist = min(vUv, 1.0 - vUv);
        float borderFade = smoothstep(0.0, 0.008, min(edgeDist.x, edgeDist.y));
        col.rgb *= mix(0.88, 1.0, borderFade);
    }

    oFragColor = col;
}
