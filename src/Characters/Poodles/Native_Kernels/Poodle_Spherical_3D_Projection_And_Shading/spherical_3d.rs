// SPDX-License-Identifier: GPL-3.0-or-later

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PartKind {
    Torso,
    Cranium,
    PomPom,
    Paw,
    Tail45,
    DryNose,
    Charm,
}

#[derive(Debug, Clone, Copy)]
pub struct Vec3 {
    pub x: f64,
    pub y: f64,
    pub z: f64,
}

impl Vec3 {
    pub fn dot(self, o: Self) -> f64 {
        self.x * o.x + self.y * o.y + self.z * o.z
    }

    pub fn normalized(self) -> Self {
        let l2 = self.dot(self);
        if l2 <= 1e-18 {
            return Self { x: 0.0, y: 1.0, z: 0.0 };
        }
        let inv = 1.0 / l2.sqrt();
        Self { x: self.x * inv, y: self.y * inv, z: self.z * inv }
    }
}

pub fn rotate_yaw_pitch(v: Vec3, yaw_rad: f64, pitch_rad: f64) -> Vec3 {
    let (cy, sy) = (yaw_rad.cos(), yaw_rad.sin());
    let (cp, sp) = (pitch_rad.cos(), pitch_rad.sin());
    let x1 = v.x * cy + v.z * sy;
    let z1 = -v.x * sy + v.z * cy;
    Vec3 {
        x: x1,
        y: v.y * cp - z1 * sp,
        z: v.y * sp + z1 * cp,
    }
}

pub fn ggx_ndf(ndh: f64, roughness: f64) -> f64 {
    let n = ndh.clamp(0.0, 1.0);
    let r = roughness.max(0.04);
    let a = r * r;
    let a2 = a * a;
    let d = (n * n) * (a2 - 1.0) + 1.0;
    a2 / (std::f64::consts::PI * d * d + 1e-12)
}

pub fn project_ellipsoid(
    center: Vec3,
    radii: Vec3,
    cam_pos: Vec3,
    yaw_rad: f64,
    pitch_rad: f64,
    focal_px: f64,
    viewport_w: f64,
    viewport_h: f64,
    poodle_y_offset: f64,
    _rider_lean_y_offset: f64,
) -> Option<(f64, f64, f64, f64, f64)> {
    let wp = Vec3 { x: center.x, y: center.y + poodle_y_offset, z: center.z };
    let d = Vec3 { x: wp.x - cam_pos.x, y: wp.y - cam_pos.y, z: wp.z - cam_pos.z };
    let vp = rotate_yaw_pitch(d, -yaw_rad, -pitch_rad);
    if vp.z <= 0.25 {
        return None;
    }
    let inv_z = focal_px.max(1.0) / vp.z;
    Some((
        viewport_w * 0.5 + vp.x * inv_z,
        viewport_h * 0.5 - vp.y * inv_z,
        (radii.x * inv_z).abs(),
        (radii.y * inv_z).abs(),
        vp.z,
    ))
}
