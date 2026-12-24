// SPDX-License-Identifier: GPL-3.0-or-later
pub const ANNINNE_TAIL_RAD: f64 = 0.7853981633974483;

#[derive(Copy, Clone, Debug)]
pub struct SdfVec3 {
    pub x: f64,
    pub y: f64,
    pub z: f64,
}

impl SdfVec3 {
    fn sub(self, b: Self) -> Self { Self { x: self.x - b.x, y: self.y - b.y, z: self.z - b.z } }
    fn add(self, b: Self) -> Self { Self { x: self.x + b.x, y: self.y + b.y, z: self.z + b.z } }
    fn scale(self, s: f64) -> Self { Self { x: self.x * s, y: self.y * s, z: self.z * s } }
    fn norm(self) -> Self {
        let m = (self.x * self.x + self.y * self.y + self.z * self.z).sqrt();
        if m < 1e-12 { Self { x: 0.0, y: 1.0, z: 0.0 } } else { self.scale(1.0 / m) }
    }
}

#[derive(Copy, Clone, Debug)]
pub struct AnatomyAssembly {
    pub torso_rx: f64,
    pub torso_ry: f64,
    pub torso_rz: f64,
    pub head_r: f64,
    pub muzzle_len: f64,
    pub tail_angle_rad: f64,
    pub poodle_y_offset: f64,
    pub rider_lean_y_offset: f64,
    pub blend_k: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct RayHit {
    pub distance_m: f64,
    pub sdf_val: f64,
    pub soft_shadow: f64,
    pub ambient_occlusion: f64,
    pub normal: SdfVec3,
}

pub fn smin(a: f64, b: f64, k: f64) -> f64 {
    let kk = k.max(1e-5);
    let h = (kk - (a - b).abs()).max(0.0) / kk;
    a.min(b) - h * h * kk * 0.25
}

pub fn sd_ellipsoid(p: SdfVec3, r: SdfVec3) -> f64 {
    let rx = r.x.max(1e-4);
    let ry = r.y.max(1e-4);
    let rz = r.z.max(1e-4);
    let k0 = ((p.x / rx).powi(2) + (p.y / ry).powi(2) + (p.z / rz).powi(2)).sqrt();
    let k1 = ((p.x / (rx * rx)).powi(2) + (p.y / (ry * ry)).powi(2) + (p.z / (rz * rz)).powi(2)).sqrt();
    if k0 < 1e-12 { -rx.min(ry.min(rz)) } else { k0 * (k0 - 1.0) / k1.max(1e-12) }
}

pub fn sd_anatomy(p: SdfVec3, a: &AnatomyAssembly) -> f64 {
    let d_torso = sd_ellipsoid(p.sub(SdfVec3 { x: 0.0, y: a.poodle_y_offset, z: 0.0 }), SdfVec3 { x: a.torso_rx, y: a.torso_ry, z: a.torso_rz });
    let d_head = sd_ellipsoid(
        p.sub(SdfVec3 { x: a.torso_rx * 0.85, y: a.poodle_y_offset + a.torso_ry * 1.15, z: 0.0 }),
        SdfVec3 { x: a.head_r, y: a.head_r * 1.06, z: a.head_r * 0.94 },
    );
    let d_muz = sd_ellipsoid(
        p.sub(SdfVec3 { x: a.torso_rx * 0.85 + a.head_r + a.muzzle_len * 0.45, y: a.poodle_y_offset + a.torso_ry * 1.05, z: 0.0 }),
        SdfVec3 { x: a.muzzle_len * 0.65, y: a.head_r * 0.46, z: a.head_r * 0.42 },
    );
    let tx = -a.torso_rx * 0.95 - 0.14 * a.tail_angle_rad.cos();
    let ty = a.poodle_y_offset + a.torso_ry * 0.45 + 0.14 * a.tail_angle_rad.sin();
    let d_tail = sd_ellipsoid(p.sub(SdfVec3 { x: tx, y: ty, z: 0.0 }), SdfVec3 { x: 0.11, y: 0.11, z: 0.11 });
    let _ = a.rider_lean_y_offset;
    smin(smin(smin(d_torso, d_head, a.blend_k), d_muz, a.blend_k * 0.6), d_tail, a.blend_k * 0.5)
}

pub fn ray_march(ro: SdfVec3, rd: SdfVec3, light_dir: SdfVec3, a: &AnatomyAssembly) -> RayHit {
    let dir = rd.norm();
    let ld = light_dir.norm();
    let mut t = 0.0;
    let mut last_sdf = 100.0;
    for _ in 0..48 {
        let p = ro.add(dir.scale(t));
        last_sdf = sd_anatomy(p, a);
        if last_sdf < 0.001 {
            let eps = 0.0015;
            let n = SdfVec3 {
                x: sd_anatomy(SdfVec3 { x: p.x + eps, y: p.y, z: p.z }, a) - sd_anatomy(SdfVec3 { x: p.x - eps, y: p.y, z: p.z }, a),
                y: sd_anatomy(SdfVec3 { x: p.x, y: p.y + eps, z: p.z }, a) - sd_anatomy(SdfVec3 { x: p.x, y: p.y - eps, z: p.z }, a),
                z: sd_anatomy(SdfVec3 { x: p.x, y: p.y, z: p.z + eps }, a) - sd_anatomy(SdfVec3 { x: p.x, y: p.y, z: p.z - eps }, a),
            }.norm();
            let mut sh = 1.0_f64;
            let mut st = 0.02_f64;
            let sro = p.add(n.scale(0.003));
            for _ in 0..24 {
                let h = sd_anatomy(sro.add(ld.scale(st)), a);
                if h < 0.0005 { sh = 0.0; break; }
                sh = sh.min(12.0 * h / st);
                st += h.clamp(0.01, 0.35);
                if st > 4.0 { break; }
            }
            return RayHit { distance_m: t, sdf_val: last_sdf, soft_shadow: sh.clamp(0.0, 1.0), ambient_occlusion: 0.85, normal: n };
        }
        t += last_sdf;
        if t > 12.0 { break; }
    }
    RayHit { distance_m: -1.0, sdf_val: last_sdf, soft_shadow: 1.0, ambient_occlusion: 1.0, normal: SdfVec3 { x: 0.0, y: 1.0, z: 0.0 } }
}
