// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Portrait Retro/Vertical Viewport Vertex Shader (GLSL ES 3.00)
// Maps Retro Upper-Landscape and Full-Vertical portrait viewports without distortion.

#version 300 es
precision highp float;

layout(location = 0) in vec2 aNdcPos;
layout(location = 1) in vec2 aUv;

uniform vec4 uViewportRect; // x, y, width, height in normalized [0..1] screen coords

out vec2 vUv;

void main() {
    vec2 scaled = aNdcPos * uViewportRect.zw + (uViewportRect.xy * 2.0 - 1.0 + uViewportRect.zw);
    vUv = aUv;
    gl_Position = vec4(scaled, 0.0, 1.0);
}
