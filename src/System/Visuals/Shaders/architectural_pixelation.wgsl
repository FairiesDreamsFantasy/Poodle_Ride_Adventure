// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — O(1) Architectural Pixelation & Scanline Shader (WebGPU WGSL)

struct PixelationUniforms {
    viewportPx: vec2<f32>,
    pixelCellSize: f32,
    scanlineIntensity: f32,
    subpixelDither: f32,
    _pad0: f32,
    _pad1: f32,
    _pad2: f32,
};

@group(0) @binding(0) var<uniform> uPix: PixelationUniforms;
@group(0) @binding(1) var uSampler: sampler;
@group(0) @binding(2) var uSceneTex: texture_2d<f32>;

fn bayer4x4(coord: vec2<f32>) -> f32 {
    let x = i32(coord.x) & 3;
    let y = i32(coord.y) & 3;
    let idx = y * 4 + x;
    var table = array<f32, 16>(
        0.0 / 16.0,  8.0 / 16.0,  2.0 / 16.0, 10.0 / 16.0,
       12.0 / 16.0,  4.0 / 16.0, 14.0 / 16.0,  6.0 / 16.0,
        3.0 / 16.0, 11.0 / 16.0,  1.0 / 16.0,  9.0 / 16.0,
       15.0 / 16.0,  7.0 / 16.0, 13.0 / 16.0,  5.0 / 16.0
    );
    return table[idx] - 0.5;
}

@fragment
fn fs_main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
    let cell = max(1.0, uPix.pixelCellSize);
    let gridCount = max(vec2<f32>(1.0), floor(uPix.viewportPx / cell));
    let snappedUv = (floor(uv * gridCount) + vec2<f32>(0.5)) / gridCount;

    let sampleCol = textureSample(uSceneTex, uSampler, snappedUv);
    let pixelPos = uv * uPix.viewportPx;

    let scanPhase = sin(pixelPos.y * 3.14159265 / cell);
    let scanAtten = 1.0 - clamp(uPix.scanlineIntensity, 0.0, 0.35) * (0.5 - 0.5 * scanPhase);
    let dither = bayer4x4(floor(pixelPos / cell)) * clamp(uPix.subpixelDither, 0.0, 0.04);

    let rgb = clamp(sampleCol.rgb * scanAtten + vec3<f32>(dither), vec3<f32>(0.0), vec3<f32>(1.0));
    return vec4<f32>(rgb, sampleCol.a);
}
