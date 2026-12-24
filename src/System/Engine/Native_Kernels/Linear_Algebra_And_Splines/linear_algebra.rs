// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — 3D Linear Algebra, Quaternions, Raycasts & Splines Kernel (Rust)

#[derive(Copy, Clone, Debug, Default)]
pub struct Vec2 { pub x: f64, pub y: f64 }

#[derive(Copy, Clone, Debug, Default)]
pub struct Vec3 { pub x: f64, pub y: f64, pub z: f64 }

#[derive(Copy, Clone, Debug)]
pub struct Quat { pub w: f64, pub x: f64, pub y: f64, pub z: f64 }

#[derive(Copy, Clone, Debug)]
pub struct Mat4 { pub m: [f64; 16] }

impl Vec3 {
    pub fn add(self, o: Self) -> Self { Self { x: self.x + o.x, y: self.y + o.y, z: self.z + o.z } }
    pub fn sub(self, o: Self) -> Self { Self { x: self.x - o.x, y: self.y - o.y, z: self.z - o.z } }
    pub fn scale(self, s: f64) -> Self { Self { x: self.x * s, y: self.y * s, z: self.z * s } }
    pub fn dot(self, o: Self) -> f64 { self.x * o.x + self.y * o.y + self.z * o.z }
    pub fn cross(self, o: Self) -> Self {
        Self { x: self.y * o.z - self.z * o.y, y: self.z * o.x - self.x * o.z, z: self.x * o.y - self.y * o.x }
    }
    pub fn length(self) -> f64 { self.dot(self).sqrt() }
    pub fn normalize(self) -> Self {
        let l = self.length();
        if l.is_finite() && l > 1e-12 { self.scale(1.0 / l) } else { Self::default() }
    }
}

impl Quat {
    pub fn identity() -> Self { Self { w: 1.0, x: 0.0, y: 0.0, z: 0.0 } }
    pub fn normalize(self) -> Self {
        let n = (self.w * self.w + self.x * self.x + self.y * self.y + self.z * self.z).sqrt();
        if n.is_finite() && n > 1e-12 { Self { w: self.w / n, x: self.x / n, y: self.y / n, z: self.z / n } }
        else { Self::identity() }
    }
    pub fn from_axis_angle(axis: Vec3, angle_rad: f64) -> Self {
        let a = axis.normalize();
        let h = angle_rad * 0.5;
        let s = h.sin();
        Self { w: h.cos(), x: a.x * s, y: a.y * s, z: a.z * s }.normalize()
    }
    pub fn rotate(self, v: Vec3) -> Vec3 {
        let u = self.normalize();
        let qv = Vec3 { x: u.x, y: u.y, z: u.z };
        let t = qv.cross(v).scale(2.0);
        v.add(t.scale(u.w)).add(qv.cross(t))
    }
    pub fn slerp(self, other: Self, t: f64) -> Self {
        let qa = self.normalize();
        let mut qb = other.normalize();
        let u = t.clamp(0.0, 1.0);
        let mut d = qa.w * qb.w + qa.x * qb.x + qa.y * qb.y + qa.z * qb.z;
        if d < 0.0 { d = -d; qb = Self { w: -qb.w, x: -qb.x, y: -qb.y, z: -qb.z }; }
        if d > 0.9995 {
            return Self {
                w: qa.w + u * (qb.w - qa.w), x: qa.x + u * (qb.x - qa.x),
                y: qa.y + u * (qb.y - qa.y), z: qa.z + u * (qb.z - qa.z),
            }.normalize();
        }
        let theta = d.clamp(-1.0, 1.0).acos();
        let st = theta.sin();
        let (wa, wb) = (((1.0 - u) * theta).sin() / st, (u * theta).sin() / st);
        Self { w: wa * qa.w + wb * qb.w, x: wa * qa.x + wb * qb.x, y: wa * qa.y + wb * qb.y, z: wa * qa.z + wb * qb.z }
    }
}

impl Mat4 {
    pub fn identity() -> Self {
        let mut m = [0.0; 16];
        m[0] = 1.0; m[5] = 1.0; m[10] = 1.0; m[15] = 1.0;
        Self { m }
    }
    pub fn mul(&self, b: &Self) -> Self {
        let mut r = [0.0; 16];
        for col in 0..4 {
            for row in 0..4 {
                let mut s = 0.0;
                for k in 0..4 { s += self.m[k * 4 + row] * b.m[col * 4 + k]; }
                r[col * 4 + row] = s;
            }
        }
        Self { m: r }
    }
    pub fn transform_point(&self, p: Vec3) -> Vec3 {
        let m = &self.m;
        let x = m[0] * p.x + m[4] * p.y + m[8] * p.z + m[12];
        let y = m[1] * p.x + m[5] * p.y + m[9] * p.z + m[13];
        let z = m[2] * p.x + m[6] * p.y + m[10] * p.z + m[14];
        let w = m[3] * p.x + m[7] * p.y + m[11] * p.z + m[15];
        if w.abs() > 1e-12 { Vec3 { x: x / w, y: y / w, z: z / w } } else { Vec3 { x, y, z } }
    }
}

pub fn point_in_polygon_winding(p: Vec2, verts: &[Vec2]) -> bool {
    if verts.len() < 3 { return false; }
    let mut wn = 0i32;
    for i in 0..verts.len() {
        let (a, b) = (verts[i], verts[(i + 1) % verts.len()]);
        let side = (b.x - a.x) * (p.y - a.y) - (p.x - a.x) * (b.y - a.y);
        if a.y <= p.y { if b.y > p.y && side > 0.0 { wn += 1; } }
        else if b.y <= p.y && side < 0.0 { wn -= 1; }
    }
    wn != 0
}

pub fn bezier_cubic_eval(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, t: f64) -> Vec3 {
    let u = t.clamp(0.0, 1.0);
    let iu = 1.0 - u;
    p0.scale(iu * iu * iu)
        .add(p1.scale(3.0 * iu * iu * u))
        .add(p2.scale(3.0 * iu * u * u))
        .add(p3.scale(u * u * u))
}

pub fn catmull_rom_eval(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, t: f64) -> Vec3 {
    let u = t.clamp(0.0, 1.0);
    let (u2, u3) = (u * u, u * u * u);
    p1.scale(2.0)
        .add(p2.sub(p0).scale(u))
        .add(p0.scale(2.0).sub(p1.scale(5.0)).add(p2.scale(4.0)).sub(p3).scale(u2))
        .add(p1.scale(3.0).sub(p0).sub(p2.scale(3.0)).add(p3).scale(u3))
        .scale(0.5)
}
