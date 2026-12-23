// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — 3D Spherical Poodle Projection Vertex Shader (GLSL ES 3.00)
// Enforces Head Stability invariant: head elevation tracks poodleYOffset independently
// of riderYOffset so leaning forward never lowers a crafted poodle's majestic head.

#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in float aPartGroup; // 0 = torso/legs, 1 = head/ears/nose, 2 = rider

uniform mat4 uModelViewProj;
uniform mat4 uModelMatrix;
uniform mat3 uNormalMatrix;
uniform float uPoodleYOffset;
uniform float uRiderYOffset;
uniform float uRiderLeanRad;
uniform float uSphereCurvature;

out vec3 vWorldPos;
out vec3 vWorldNormal;
out vec2 vUv;
out float vPartGroup;
out float vRadialDepth;

void main() {
    vec3 localPos = aPosition;

    // Head Stability Standardization:
    // Part group 1 (head) is strictly locked to uPoodleYOffset and ignores uRiderYOffset / uRiderLeanRad.
    if (aPartGroup > 0.5 && aPartGroup < 1.5) {
        localPos.y += uPoodleYOffset;
    } else if (aPartGroup >= 1.5) {
        // Rider torso leans forward around saddle pivot
        float c = cos(uRiderLeanRad);
        float s = sin(uRiderLeanRad);
        float rotatedY = localPos.y * c - localPos.z * s;
        float rotatedZ = localPos.y * s + localPos.z * c;
        localPos.y = rotatedY + uPoodleYOffset + uRiderYOffset;
        localPos.z = rotatedZ;
    } else {
        localPos.y += uPoodleYOffset;
    }

    // Subtle spherical perspective projection matching Poodle3DRenderer
    float r2 = dot(localPos.xz, localPos.xz);
    localPos.y -= uSphereCurvature * r2 * 0.015;

    vec4 worldPos = uModelMatrix * vec4(localPos, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(uNormalMatrix * aNormal);
    vUv = aUv;
    vPartGroup = aPartGroup;
    vRadialDepth = length(worldPos.xz);

    gl_Position = uModelViewProj * vec4(localPos, 1.0);
}
