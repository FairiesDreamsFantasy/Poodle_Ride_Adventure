// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Circadian Night Mode Blue-Light Filter (GLSL ES 3.00)
// Automatically active 16:00 to 03:00 wellness window; reduces melanopic blue energy
// while preserving WCAG 2.1 relative luminance and storybook legibility.

#version 300 es
precision highp float;

in vec2 vUv;

uniform sampler2D uSceneTex;
uniform float uNightModeStrength; // 0.0 (day) .. 1.0 (full 16:00-03:00 wellness filter)
uniform float uThemeMode;         // 0 = White, 1 = Cream, 2 = Night

out vec4 oFragColor;

vec3 srgbToLinear(vec3 c) {
    vec3 lo = c / 12.92;
    vec3 hi = pow((c + 0.055) / 1.055, vec3(2.4));
    return mix(hi, lo, step(c, vec3(0.04045)));
}

vec3 linearToSrgb(vec3 c) {
    vec3 lo = c * 12.92;
    vec3 hi = 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
    return mix(hi, lo, step(c, vec3(0.0031308)));
}

void main() {
    vec4 src = texture(uSceneTex, vUv);
    vec3 lin = srgbToLinear(src.rgb);

    // Rec. 709 relative luminance before filtering
    float lumBefore = dot(lin, vec3(0.2126, 0.7152, 0.0722));

    float strength = clamp(uNightModeStrength, 0.0, 1.0);
    // Warm blackbody spectral transfer (~3200K at full strength)
    vec3 warmWeights = mix(vec3(1.0, 1.0, 1.0), vec3(1.04, 0.91, 0.62), strength);
    vec3 filtered = lin * warmWeights;

    if (uThemeMode > 0.5 && uThemeMode < 1.5) {
        // Cream storybook parchment warmth
        filtered *= vec3(1.00, 0.97, 0.89);
    } else if (uThemeMode >= 1.5) {
        // Night storybook low-glare attenuation
        filtered *= vec3(0.92, 0.86, 0.74);
    }

    // Preserve perceived contrast stability via partial luminance restoration
    float lumAfter = max(dot(filtered, vec3(0.2126, 0.7152, 0.0722)), 1e-5);
    float restore = mix(1.0, clamp(lumBefore / lumAfter, 0.88, 1.12), 0.35 * strength);
    vec3 finalSrgb = linearToSrgb(clamp(filtered * restore, 0.0, 1.0));

    oFragColor = vec4(finalSrgb, src.a);
}
