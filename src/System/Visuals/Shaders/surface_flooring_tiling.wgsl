// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Procedural Surface & Flooring Tiling Shader (WebGPU WGSL)

struct FlooringUniforms {
    primaryColor: vec4<f32>,
    secondaryColor: vec4<f32>,
    surfaceType: u32,
    tileScaleFt: f32,
    _pad0: f32,
    _pad1: f32,
};

@group(0) @binding(0) var<uniform> uFloor: FlooringUniforms;

fn hash21(p: vec2<f32>) -> f32 {
    var h = fract(p * vec2<f32>(234.34, 435.345));
    h += dot(h, h + vec2<f32>(34.23));
    return fract(h.x * h.y);
}

@fragment
fn fs_main(@location(0) worldFt: vec2<f32>) -> @location(0) vec4<f32> {
    let scale = max(0.25, uFloor.tileScaleFt);
    let p = worldFt / scale;
    let c1 = uFloor.primaryColor.rgb;
    let c2 = uFloor.secondaryColor.rgb;
    var col = c1;

    if (uFloor.surfaceType == 0u) {
        let f = fract(p);
        let grout = step(0.04, f.x) * step(0.04, f.y) * step(f.x, 0.96) * step(f.y, 0.96);
        let checker = (floor(p.x) + floor(p.y)) - 2.0 * floor((floor(p.x) + floor(p.y)) * 0.5);
        col = mix(c2 * 0.45, mix(c1, c2, checker * 0.25), grout);
    } else if (uFloor.surfaceType == 1u) {
        let row = floor(p.y * 4.0);
        let offset = (row - 2.0 * floor(row * 0.5)) * 0.5;
        let plankUv = vec2<f32>(p.x * 0.5 + offset, p.y * 4.0);
        let f = fract(plankUv);
        let seam = step(0.03, f.x) * step(0.06, f.y);
        let grain = sin(plankUv.x * 18.0 + sin(plankUv.y * 9.0) * 2.0) * 0.5 + 0.5;
        let tone = hash21(floor(plankUv));
        col = mix(c2 * 0.4, mix(c1, c2, 0.25 * grain + 0.2 * tone), seam);
    } else if (uFloor.surfaceType == 2u) {
        let warp = sin(p.x * 42.0) * 0.5 + 0.5;
        let weft = sin(p.y * 42.0) * 0.5 + 0.5;
        col = mix(c1, c2, mix(warp, weft, 0.5) * 0.35);
    } else if (uFloor.surfaceType == 3u) {
        let row = floor(p.y);
        let offset = (row - 2.0 * floor(row * 0.5)) * 0.5;
        let stoneUv = vec2<f32>(p.x + offset, p.y);
        let f = fract(stoneUv);
        let mortar = step(0.05, f.x) * step(0.06, f.y);
        let shade = hash21(floor(stoneUv));
        col = mix(c2 * 0.5, mix(c1, c2, shade * 0.45), mortar);
    } else {
        let blade = hash21(floor(p * 6.0));
        let sway = sin(p.x * 8.0 + p.y * 5.0) * 0.5 + 0.5;
        col = mix(c1, c2, blade * 0.55 + sway * 0.15);
    }

    return vec4<f32>(col, 1.0);
}
