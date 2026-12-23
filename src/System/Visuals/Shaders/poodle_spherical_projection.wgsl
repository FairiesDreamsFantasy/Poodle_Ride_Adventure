// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — 3D Spherical Poodle Projection & Coat Shader (WebGPU WGSL)
// Preserves Head Stability Standardization and warm/dry nose specular mirror shine.

struct CameraUniforms {
    modelViewProj: mat4x4<f32>,
    modelMatrix: mat4x4<f32>,
    cameraPos: vec4<f32>,
    keyLightDir: vec4<f32>,
    keyLightColor: vec4<f32>,
    ambientColor: vec4<f32>,
    coatBaseColor: vec4<f32>,
    noseBaseColor: vec4<f32>,
    fogColorAndDensity: vec4<f32>,
    kinematics: vec4<f32>, // x=poodleYOffset, y=riderYOffset, z=riderLeanRad, w=sphereCurvature
    materialFlags: vec4<f32>, // x=noseIsWarmDry
};

@group(0) @binding(0) var<uniform> u: CameraUniforms;

struct VertexIn {
    @location(0) position: vec3<f32>,
    @location(1) normal: vec3<f32>,
    @location(2) uv: vec2<f32>,
    @location(3) partGroup: f32,
};

struct VertexOut {
    @builtin(position) clipPos: vec4<f32>,
    @location(0) worldPos: vec3<f32>,
    @location(1) worldNormal: vec3<f32>,
    @location(2) uv: vec2<f32>,
    @location(3) partGroup: f32,
    @location(4) radialDepth: f32,
};

@vertex
fn vs_main(in: VertexIn) -> VertexOut {
    var localPos = in.position;
    let poodleY = u.kinematics.x;
    let riderY = u.kinematics.y;
    let leanRad = u.kinematics.z;
    let curvature = u.kinematics.w;

    // Head Stability: group 1 tracks poodleY only
    if (in.partGroup > 0.5 && in.partGroup < 1.5) {
        localPos.y += poodleY;
    } else if (in.partGroup >= 1.5) {
        let c = cos(leanRad);
        let s = sin(leanRad);
        let ry = localPos.y * c - localPos.z * s;
        let rz = localPos.y * s + localPos.z * c;
        localPos.y = ry + poodleY + riderY;
        localPos.z = rz;
    } else {
        localPos.y += poodleY;
    }

    let r2 = dot(localPos.xz, localPos.xz);
    localPos.y -= curvature * r2 * 0.015;

    let wp = u.modelMatrix * vec4<f32>(localPos, 1.0);
    let wn = normalize((u.modelMatrix * vec4<f32>(in.normal, 0.0)).xyz);

    var out: VertexOut;
    out.clipPos = u.modelViewProj * vec4<f32>(localPos, 1.0);
    out.worldPos = wp.xyz;
    out.worldNormal = wn;
    out.uv = in.uv;
    out.partGroup = in.partGroup;
    out.radialDepth = length(wp.xz);
    return out;
}

fn hash21(p: vec2<f32>) -> f32 {
    var h = fract(p * vec2<f32>(123.34, 456.21));
    h += dot(h, h + vec2<f32>(45.32));
    return fract(h.x * h.y);
}

fn curlyCoatPattern(uv: vec2<f32>) -> f32 {
    let cell = floor(uv * 28.0);
    let f = fract(uv * 28.0) - vec2<f32>(0.5);
    let phase = hash21(cell) * 6.2831853;
    return sin(length(f) * 14.0 + phase) * 0.5 + 0.5;
}

@fragment
fn fs_main(in: VertexOut) -> @location(0) vec4<f32> {
    let n = normalize(in.worldNormal);
    let v = normalize(u.cameraPos.xyz - in.worldPos);
    let l = normalize(u.keyLightDir.xyz);
    let h = normalize(l + v);

    let ndotl = max(dot(n, l), 0.0);
    let ndoth = max(dot(n, h), 0.0);
    let fresnel = pow(1.0 - max(dot(n, v), 0.0), 4.0);

    let isNose = (in.partGroup > 0.5 && in.partGroup < 1.5 && in.uv.y > 0.86);
    var albedo = u.coatBaseColor.rgb;
    var specPower: f32 = 18.0;
    var specStrength: f32 = 0.14;

    if (isNose) {
        albedo = u.noseBaseColor.rgb;
        if (u.materialFlags.x > 0.5) {
            specPower = 96.0;
            specStrength = 0.78;
        } else {
            specPower = 40.0;
            specStrength = 0.45;
        }
    } else {
        let curl = curlyCoatPattern(in.uv);
        albedo *= (0.90 + 0.16 * curl);
    }

    let diffuse = albedo * (u.ambientColor.rgb + u.keyLightColor.rgb * ndotl);
    let specular = u.keyLightColor.rgb * pow(ndoth, specPower) * specStrength;
    let rim = u.keyLightColor.rgb * fresnel * select(0.12, 0.22, isNose);

    let lit = diffuse + specular + rim;
    let fogFactor = clamp(1.0 - exp(-u.fogColorAndDensity.w * in.radialDepth * 0.012), 0.0, 0.85);
    let finalRgb = mix(lit, u.fogColorAndDensity.rgb, fogFactor);
    return vec4<f32>(finalRgb, 1.0);
}
