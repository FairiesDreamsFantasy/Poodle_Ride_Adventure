// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — 3D Spherical Projection & Head Stability Safe Kernel (Rust)

#![allow(dead_code)]

#[repr(u8)]
#[derive(Copy, Clone, Debug, PartialEq, Eq)]
pub enum BodyPartGroup {
    TorsoOrLimb = 0,
    HeadOrNose = 1,
    RiderTorso = 2,
}

#[derive(Copy, Clone, Debug, Default)]
pub struct Vec3 {
    pub x: f64,
    pub y: f64,
    pub z: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct Quat {
    pub w: f64,
    pub x: f64,
    pub y: f64,
    pub z: f64,
}

impl Quat {
    pub fn identity() -> Self {
        Self { w: 1.0, x: 0.0, y: 0.0, z: 0.0 }
    }

    pub fn normalized(self) -> Self {
        let mag = (self.w * self.w + self.x * self.x + self.y * self.y + self.z * self.z).sqrt();
        if mag < 1e-12 {
            return Self::identity();
        }
        let inv = 1.0 / mag;
        Self {
            w: self.w * inv,
            x: self.x * inv,
            y: self.y * inv,
            z: self.z * inv,
        }
    }

    pub fn from_euler_yxz(yaw: f64, pitch: f64, roll: f64) -> Self {
        let (sy, cy) = (yaw * 0.5).sin_cos();
        let (sp, cp) = (pitch * 0.5).sin_cos();
        let (sr, cr) = (roll * 0.5).sin_cos();
        Self {
            w: cy * cp * cr + sy * sp * sr,
            x: cy * sp * cr + sy * cp * sr,
            y: sy * cp * cr - cy * sp * sr,
            z: cy * cp * sr - sy * sp * cr,
        }
        .normalized()
    }

    pub fn rotate(self, v: Vec3) -> Vec3 {
        let tx = 2.0 * (self.y * v.z - self.z * v.y);
        let ty = 2.0 * (self.z * v.x - self.x * v.z);
        let tz = 2.0 * (self.x * v.y - self.y * v.x);
        Vec3 {
            x: v.x + self.w * tx + (self.y * tz - self.z * ty),
            y: v.y + self.w * ty + (self.z * tx - self.x * tz),
            z: v.z + self.w * tz + (self.x * ty - self.y * tx),
        }
    }
}

#[derive(Copy, Clone, Debug)]
pub struct Camera3D {
    pub position: Vec3,
    pub yaw_rad: f64,
    pub pitch_rad: f64,
    pub focal_length_px: f64,
    pub viewport_center_x: f64,
    pub viewport_center_y: f64,
    pub near_clip: f64,
    pub far_clip: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct SpherePrimitive {
    pub id: u32,
    pub group: BodyPartGroup,
    pub local_center: Vec3,
    pub radius: f64,
}

#[derive(Copy, Clone, Debug, Default)]
pub struct ProjectedSphere {
    pub id: u32,
    pub screen_x: f64,
    pub screen_y: f64,
    pub screen_radius: f64,
    pub view_depth: f64,
    pub visible: bool,
}

pub fn apply_head_stability_kinematics(
    group: BodyPartGroup,
    local_pos: Vec3,
    poodle_y_offset: f64,
    rider_y_offset: f64,
    rider_lean_rad: f64,
) -> Vec3 {
    match group {
        BodyPartGroup::HeadOrNose | BodyPartGroup::TorsoOrLimb => Vec3 {
            x: local_pos.x,
            y: local_pos.y + poodle_y_offset,
            z: local_pos.z,
        },
        BodyPartGroup::RiderTorso => {
            let (s, c) = rider_lean_rad.sin_cos();
            let ry = local_pos.y * c - local_pos.z * s;
            let rz = local_pos.y * s + local_pos.z * c;
            Vec3 {
                x: local_pos.x,
                y: ry + poodle_y_offset + rider_y_offset,
                z: rz,
            }
        }
    }
}

pub fn project_sphere(
    cam: &Camera3D,
    prim: &SpherePrimitive,
    model_rot: Quat,
    model_origin: Vec3,
    poodle_y_offset: f64,
    rider_y_offset: f64,
    rider_lean_rad: f64,
) -> ProjectedSphere {
    let kin = apply_head_stability_kinematics(
        prim.group,
        prim.local_center,
        poodle_y_offset,
        rider_y_offset,
        rider_lean_rad,
    );
    let rot = model_rot.rotate(kin);
    let dx = rot.x + model_origin.x - cam.position.x;
    let dy = rot.y + model_origin.y - cam.position.y;
    let dz = rot.z + model_origin.z - cam.position.z;

    let (sy, cy) = (-cam.yaw_rad).sin_cos();
    let vx1 = dx * cy - dz * sy;
    let vz1 = dx * sy + dz * cy;

    let (sp, cp) = (-cam.pitch_rad).sin_cos();
    let vy = dy * cp - vz1 * sp;
    let vz = dy * sp + vz1 * cp;

    if vz <= cam.near_clip || vz >= cam.far_clip {
        return ProjectedSphere {
            id: prim.id,
            view_depth: vz,
            visible: false,
            ..Default::default()
        };
    }

    let inv_z = cam.focal_length_px / vz;
    let sr = prim.radius * inv_z;
    ProjectedSphere {
        id: prim.id,
        screen_x: cam.viewport_center_x + vx1 * inv_z,
        screen_y: cam.viewport_center_y - vy * inv_z,
        screen_radius: sr,
        view_depth: vz,
        visible: sr > 0.25,
    }
}

pub fn sort_back_to_front(spheres: &mut [ProjectedSphere]) {
    spheres.sort_by(|a, b| b.view_depth.total_cmp(&a.view_depth));
}
