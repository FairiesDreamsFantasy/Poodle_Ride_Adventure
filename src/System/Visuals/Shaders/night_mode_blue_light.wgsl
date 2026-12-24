// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Circadian Night Mode Blue-Light Filter (WebGPU WGSL)
// Wellness blue-light reduction active 16:00–03:00 with sRGB-linear precision.

struct NightModeUniforms {
    nightStrength: f32,
    themeMode: f32,
    _pad0: f32,
    _pad1: f32,
};

@group(0) @binding(0) var<uniform> uNight: NightModeUniforms;
@group(0) @binding(1) var uSampler: sampler;
@group(0) @binding(2) var uSceneTex: texture_2d<f32>;

fn srgbToLinear(c: vec3<f32>) -> vec3<f32> {
    let lo = c / 12.92;
    let hi = pow((c + vec3<f32>(0.055)) / 1.055, vec3<f32>(2.4));
    return select(hi, lo, c <= vec3<f32>(0.04045));
}

fn linearToSrgb(c: vec3<f32>) -> vec3<f32> {
    let safeC = max(c, vec3<f32>(0.0));
    let lo = safeC * 12.92;
    let hi = 1.055 * pow(safeC, vec3<f32>(1.0 / 2.4)) - vec3<f32>(0.055);
    return select(hi, lo, safeC <= vec3<f32>(0.0031308));
}

@fragment
fn fs_main(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
    let src = textureSample(uSceneTex, uSampler, uv);
    let lin = srgbToLinear(src.rgb);
    let lumBefore = dot(lin, vec3<f32>(0.2126, 0.7152, 0.0722));

    let strength = clamp(uNight.nightStrength, 0.0, 1.0);
    let warmWeights = mix(vec3<f32>(1.0), vec3<f32>(1.04, 0.91, 0.62), strength);
    var filtered = lin * warmWeights;

    if (uNight.themeMode > 0.5 && uNight.themeMode < 1.5) {
        filtered *= vec3<f32>(1.00, 0.97, 0.89);
    } else if (uNight.themeMode >= 1.5) {
        filtered *= vec3<f32>(0.92, 0.86, 0.74);
    }

    let lumAfter = max(dot(filtered, vec3<f32>(0.2126, 0.7152, 0.0722)), 1e-5);
    let restore = mix(1.0, clamp(lumBefore / lumAfter, 0.88, 1.12), 0.35 * strength);
    let outRgb = linearToSrgb(clamp(filtered * restore, vec3<f32>(0.0), vec3<f32>(1.0)));
    return vec4<f32>(outRgb, src.a);
}
