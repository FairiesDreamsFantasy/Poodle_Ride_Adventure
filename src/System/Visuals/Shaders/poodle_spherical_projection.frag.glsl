// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — 3D Spherical Poodle Coat & Nose Shading Fragment Shader (GLSL ES 3.00)
// Renders shaded curly coat micro-roughness and crafted warm/dry nose mirror shine.

#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vWorldNormal;
in vec2 vUv;
in float vPartGroup;
in float vRadialDepth;

uniform vec3 uCameraPos;
uniform vec3 uKeyLightDir;
uniform vec3 uKeyLightColor;
uniform vec3 uAmbientColor;
uniform vec3 uCoatBaseColor;
uniform vec3 uNoseBaseColor;
uniform float uNoseIsWarmDry; // 1.0 = crafted warm/dry mirror shine; 0.0 = wet matte
uniform float uFogDensity;
uniform vec3 uFogColor;

out vec4 oFragColor;

float hash21(vec2 p) {
    vec2 h = fract(p * vec2(123.34, 456.21));
    h += dot(h, h + 45.32);
    return fract(h.x * h.y);
}

float curlyCoatMicroNormal(vec2 uv) {
    vec2 cell = floor(uv * 28.0);
    vec2 f = fract(uv * 28.0) - 0.5;
    float jitter = hash21(cell) * 6.2831853;
    float curl = sin(length(f) * 14.0 + jitter) * 0.5 + 0.5;
    return curl;
}

void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(uCameraPos - vWorldPos);
    vec3 L = normalize(uKeyLightDir);
    vec3 H = normalize(L + V);

    float ndotl = max(dot(N, L), 0.0);
    float ndoth = max(dot(N, H), 0.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0);

    bool isNoseRegion = (vPartGroup > 0.5 && vPartGroup < 1.5 && vUv.y > 0.86);
    vec3 albedo = uCoatBaseColor;
    float specPower = 18.0;
    float specStrength = 0.14;

    if (isNoseRegion) {
        albedo = uNoseBaseColor;
        if (uNoseIsWarmDry > 0.5) {
            // Warm and dry nose with meaningful mirror shine (Standardization "A")
            specPower = 96.0;
            specStrength = 0.78;
        } else {
            // Cold and wet nose (Standardization "C")
            specPower = 40.0;
            specStrength = 0.45;
        }
    } else {
        float curlMod = curlyCoatMicroNormal(vUv);
        albedo *= (0.90 + 0.16 * curlMod);
    }

    vec3 diffuse = albedo * (uAmbientColor + uKeyLightColor * ndotl);
    vec3 specular = uKeyLightColor * pow(ndoth, specPower) * specStrength;
    vec3 rim = uKeyLightColor * fresnel * (isNoseRegion ? 0.22 : 0.12);

    vec3 lit = diffuse + specular + rim;
    float fogFactor = 1.0 - exp(-uFogDensity * vRadialDepth * 0.012);
    vec3 finalRgb = mix(lit, uFogColor, clamp(fogFactor, 0.0, 0.85));

    oFragColor = vec4(finalRgb, 1.0);
}
