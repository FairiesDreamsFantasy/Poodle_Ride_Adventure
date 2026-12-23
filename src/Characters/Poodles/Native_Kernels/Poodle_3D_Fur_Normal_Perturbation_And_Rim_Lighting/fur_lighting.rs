// SPDX-License-Identifier: GPL-3.0-or-later
#[derive(Copy, Clone, Debug)]
pub struct Vec3 {
    pub x: f64,
    pub y: f64,
    pub z: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct FurShaderSpec {
    pub curl_freq: f64,
    pub bump_strength: f64,
    pub primary_roughness: f64,
    pub secondary_roughness: f64,
    pub primary_shift: f64,
    pub secondary_shift: f64,
    pub rim_power: f64,
    pub rim_gain: f64,
    pub diffuse_wrap: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct FurSample {
    pub diffuse: f64,
    pub primary_spec: f64,
    pub secondary_spec: f64,
    pub rim_term: f64,
    pub total_intensity: f64,
    pub perturbed_normal: Vec3,
}

fn norm(v: Vec3) -> Vec3 {
    let m = (v.x * v.x + v.y * v.y + v.z * v.z).sqrt();
    if m < 1e-12 { Vec3 { x: 0.0, y: 1.0, z: 0.0 } } else { Vec3 { x: v.x / m, y: v.y / m, z: v.z / m } }
}

fn dot(a: Vec3, b: Vec3) -> f64 { a.x * b.x + a.y * b.y + a.z * b.z }

fn hash_lattice(x: i32, y: i32, z: i32) -> f64 {
    let mut h = (x as u32).wrapping_mul(374_761_393)
        .wrapping_add((y as u32).wrapping_mul(668_265_263))
        .wrapping_add((z as u32).wrapping_mul(2_147_483_647));
    h = (h ^ (h >> 13)).wrapping_mul(1_274_126_177);
    h ^= h >> 16;
    (h & 0x00FF_FFFF) as f64 / 16_777_216.0
}

fn fade(t: f64) -> f64 { t * t * t * (t * (t * 6.0 - 15.0) + 10.0) }

fn value_noise3(x: f64, y: f64, z: f64) -> f64 {
    let (fx, fy, fz) = (x.floor(), y.floor(), z.floor());
    let (ix, iy, iz) = (fx as i32, fy as i32, fz as i32);
    let (ux, uy, uz) = (fade(x - fx), fade(y - fy), fade(z - fz));
    let x00 = hash_lattice(ix, iy, iz) + ux * (hash_lattice(ix + 1, iy, iz) - hash_lattice(ix, iy, iz));
    let x10 = hash_lattice(ix, iy + 1, iz) + ux * (hash_lattice(ix + 1, iy + 1, iz) - hash_lattice(ix, iy + 1, iz));
    let x01 = hash_lattice(ix, iy, iz + 1) + ux * (hash_lattice(ix + 1, iy, iz + 1) - hash_lattice(ix, iy, iz + 1));
    let x11 = hash_lattice(ix, iy + 1, iz + 1) + ux * (hash_lattice(ix + 1, iy + 1, iz + 1) - hash_lattice(ix, iy + 1, iz + 1));
    let y0 = x00 + uy * (x10 - x00);
    let y1 = x01 + uy * (x11 - x01);
    y0 + uz * (y1 - y0)
}

pub fn spec_for_poodle(index: u32) -> FurShaderSpec {
    match index {
        1 => FurShaderSpec { curl_freq: 6.5, bump_strength: 0.22, primary_roughness: 0.30, secondary_roughness: 0.52, primary_shift: -0.06, secondary_shift: 0.09, rim_power: 3.2, rim_gain: 0.34, diffuse_wrap: 0.26 },
        2 => FurShaderSpec { curl_freq: 8.0, bump_strength: 0.18, primary_roughness: 0.38, secondary_roughness: 0.62, primary_shift: -0.08, secondary_shift: 0.10, rim_power: 2.8, rim_gain: 0.30, diffuse_wrap: 0.28 },
        3 => FurShaderSpec { curl_freq: 7.4, bump_strength: 0.16, primary_roughness: 0.36, secondary_roughness: 0.58, primary_shift: -0.07, secondary_shift: 0.11, rim_power: 3.0, rim_gain: 0.32, diffuse_wrap: 0.25 },
        _ => FurShaderSpec { curl_freq: 9.2, bump_strength: 0.26, primary_roughness: 0.42, secondary_roughness: 0.68, primary_shift: -0.08, secondary_shift: 0.12, rim_power: 3.4, rim_gain: 0.38, diffuse_wrap: 0.24 },
    }
}

pub fn fbm3(x: f64, y: f64, z: f64, octaves: u32) -> f64 {
    let mut sum = 0.0;
    let mut amp = 0.5;
    let mut freq = 1.0;
    for _ in 0..octaves.clamp(1, 6) {
        sum += amp * (2.0 * value_noise3(x * freq, y * freq, z * freq) - 1.0);
        freq *= 2.03;
        amp *= 0.5;
    }
    sum
}

pub fn evaluate(spec: &FurShaderSpec, pos: Vec3, normal: Vec3, tangent: Vec3, view_dir: Vec3, light_dir: Vec3) -> FurSample {
    let eps = 0.015;
    let f0 = fbm3(pos.x * spec.curl_freq, pos.y * spec.curl_freq, pos.z * spec.curl_freq, 3);
    let gx = (fbm3((pos.x + eps) * spec.curl_freq, pos.y * spec.curl_freq, pos.z * spec.curl_freq, 3) - f0) / eps;
    let gy = (fbm3(pos.x * spec.curl_freq, (pos.y + eps) * spec.curl_freq, pos.z * spec.curl_freq, 3) - f0) / eps;
    let gz = (fbm3(pos.x * spec.curl_freq, pos.y * spec.curl_freq, (pos.z + eps) * spec.curl_freq, 3) - f0) / eps;
    let bn = norm(normal);
    let n = norm(Vec3 { x: bn.x - spec.bump_strength * gx, y: bn.y - spec.bump_strength * gy, z: bn.z - spec.bump_strength * gz });
    let l = norm(light_dir);
    let v = norm(view_dir);
    let h = norm(Vec3 { x: l.x + v.x, y: l.y + v.y, z: l.z + v.z });
    let wrap = spec.diffuse_wrap.clamp(0.0, 0.8);
    let diffuse = ((dot(n, l) + wrap) / (1.0 + wrap)).max(0.0);
    let lobe = |shift: f64, rough: f64| -> f64 {
        let t = norm(Vec3 { x: tangent.x + shift * n.x, y: tangent.y + shift * n.y, z: tangent.z + shift * n.z });
        let sin_th = (1.0 - dot(t, h).clamp(-1.0, 1.0).powi(2)).max(0.0).sqrt();
        let r = rough.clamp(0.05, 1.0);
        sin_th.powf((2.0 / (r * r) - 2.0).max(1.0))
    };
    let s1 = 0.28 * lobe(spec.primary_shift, spec.primary_roughness) * diffuse.max(0.15);
    let s2 = 0.14 * lobe(spec.secondary_shift, spec.secondary_roughness) * diffuse.max(0.15);
    let rim = spec.rim_gain * (1.0 - dot(n, v).clamp(0.0, 1.0)).powf(spec.rim_power);
    FurSample { diffuse, primary_spec: s1, secondary_spec: s2, rim_term: rim, total_intensity: diffuse + s1 + s2 + rim, perturbed_normal: n }
}
