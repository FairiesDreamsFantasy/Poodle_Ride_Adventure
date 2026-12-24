// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Portrait Retro/Vertical Viewport Shader (WebGPU WGSL)

struct PortraitUniforms {
    sourceSizePx: vec2<f32>,
    targetSizePx: vec2<f32>,
    retroMode: f32,
    _pad0: f32,
    _pad1: f32,
    _pad2: f32,
};

@group(0) @binding(0) var<uniform> uPort: PortraitUniforms;
@group(0) @binding(1) var uSampler: sampler;
@group(0) @binding(2) var uPlayfieldTex: texture_2d<f32>;

struct VsOut {
    @builtin(position) pos: vec4<f32>,
    @location(0) uv: vec2<f32>,
};

@vertex
fn vs_main(@builtin(vertex_index) vid: u32) -> VsOut {
    var positions = array<vec2<f32>, 3>(
        vec2<f32>(-1.0, -1.0),
        vec2<f32>( 3.0, -1.0),
        vec2<f32>(-1.0,  3.0)
    );
    var uvs = array<vec2<f32>, 3>(
        vec2<f32>(0.0, 1.0),
        vec2<f32>(2.0, 1.0),
        vec2<f32>(0.0, -1.0)
    );
    var out: VsOut;
    out.pos = vec4<f32>(positions[vid], 0.0, 1.0);
    out.uv = uvs[vid];
    return out;
}

@fragment
fn fs_main(in: VsOut) -> @location(0) vec4<f32> {
    let srcSize = max(uPort.sourceSizePx, vec2<f32>(1.0));
    let dstSize = max(uPort.targetSizePx, vec2<f32>(1.0));
    let texel = in.uv * srcSize;
    let scale = max(vec2<f32>(1.0), floor(dstSize / srcSize));
    let f = fract(texel);
    let region = clamp(f * scale, vec2<f32>(0.0), vec2<f32>(0.5)) +
                 clamp((f - vec2<f32>(1.0)) * scale + vec2<f32>(0.5), vec2<f32>(0.0), vec2<f32>(0.5));
    let sharpUv = (floor(texel) + region) / srcSize;

    var col = textureSample(uPlayfieldTex, uSampler, sharpUv);
    if (uPort.retroMode > 0.5) {
        let edgeDist = min(in.uv, vec2<f32>(1.0) - in.uv);
        let fade = smoothstep(0.0, 0.008, min(edgeDist.x, edgeDist.y));
        col = vec4<f32>(col.rgb * mix(0.88, 1.0, fade), col.a);
    }
    return col;
}
