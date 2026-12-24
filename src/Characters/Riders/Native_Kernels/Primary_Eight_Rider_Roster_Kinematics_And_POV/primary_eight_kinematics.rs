// SPDX-License-Identifier: GPL-3.0-or-later

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum PrimaryRiderId {
    FairyRider = 0,
    Mary = 1,
    Edward = 2,
    GeorgeBlake = 3,
    AngelaBlake = 4,
    SeanWhite = 5,
    ShannonWhite = 6,
    Femmy = 7,
}

#[derive(Clone, Copy, Debug)]
pub struct PrimaryRiderSpec {
    pub id: PrimaryRiderId,
    pub canonical_id: &'static str,
    pub display_name: &'static str,
    pub height_inches: f64,
    pub camera_height_offset: f64,
    pub eye_level_offset: f64,
    pub field_of_view_deg: f64,
    pub is_compact_rider: bool,
    pub is_babylon_free: bool,
}

#[derive(Clone, Copy, Debug)]
pub struct SaddleKinematicsInput {
    pub rider_id: PrimaryRiderId,
    pub poodle_y_offset: f64,
    pub poodle_head_y_base: f64,
    pub lean_forward_01: f64,
    pub gallop_phase_rad: f64,
    pub speed_fps: f64,
}

#[derive(Clone, Copy, Debug)]
pub struct SaddleKinematicsFrame {
    pub rider_torso_y_offset: f64,
    pub rider_forward_pitch_deg: f64,
    pub stirrup_drop_in: f64,
    pub pov_camera_height_world: f64,
    pub pov_fov_deg: f64,
    pub collar_grasp_tension_n: f64,
    pub mounted_poodle_head_y: f64,
    pub head_stability_preserved: bool,
    pub compact_proportion_active: bool,
}

pub const PRIMARY_SPECS: [PrimaryRiderSpec; 8] = [
    PrimaryRiderSpec {
        id: PrimaryRiderId::FairyRider,
        canonical_id: "fairy-rider",
        display_name: "Fairy-Rider",
        height_inches: 64.0,
        camera_height_offset: 64.0,
        eye_level_offset: 3.5,
        field_of_view_deg: 95.0,
        is_compact_rider: false,
        is_babylon_free: true,
    },
    PrimaryRiderSpec {
        id: PrimaryRiderId::Mary,
        canonical_id: "mary",
        display_name: "Mary",
        height_inches: 75.0,
        camera_height_offset: 74.0,
        eye_level_offset: 3.5,
        field_of_view_deg: 95.0,
        is_compact_rider: false,
        is_babylon_free: true,
    },
    PrimaryRiderSpec {
        id: PrimaryRiderId::Edward,
        canonical_id: "edward",
        display_name: "Edward",
        height_inches: 73.0,
        camera_height_offset: 72.0,
        eye_level_offset: 3.5,
        field_of_view_deg: 95.0,
        is_compact_rider: false,
        is_babylon_free: true,
    },
    PrimaryRiderSpec {
        id: PrimaryRiderId::GeorgeBlake,
        canonical_id: "george",
        display_name: "George Blake",
        height_inches: 52.0,
        camera_height_offset: 52.0,
        eye_level_offset: 3.5,
        field_of_view_deg: 95.0,
        is_compact_rider: true,
        is_babylon_free: true,
    },
    PrimaryRiderSpec {
        id: PrimaryRiderId::AngelaBlake,
        canonical_id: "angela",
        display_name: "Angela Blake",
        height_inches: 80.0,
        camera_height_offset: 78.0,
        eye_level_offset: 3.5,
        field_of_view_deg: 95.0,
        is_compact_rider: false,
        is_babylon_free: true,
    },
    PrimaryRiderSpec {
        id: PrimaryRiderId::SeanWhite,
        canonical_id: "sean_white",
        display_name: "Sean White",
        height_inches: 39.0,
        camera_height_offset: 42.0,
        eye_level_offset: 3.5,
        field_of_view_deg: 95.0,
        is_compact_rider: true,
        is_babylon_free: true,
    },
    PrimaryRiderSpec {
        id: PrimaryRiderId::ShannonWhite,
        canonical_id: "shannon_white",
        display_name: "Shannon White",
        height_inches: 71.5,
        camera_height_offset: 70.0,
        eye_level_offset: 3.5,
        field_of_view_deg: 95.0,
        is_compact_rider: false,
        is_babylon_free: true,
    },
    PrimaryRiderSpec {
        id: PrimaryRiderId::Femmy,
        canonical_id: "femmy",
        display_name: "Femmy",
        height_inches: 47.0,
        camera_height_offset: 48.0,
        eye_level_offset: 3.5,
        field_of_view_deg: 95.0,
        is_compact_rider: true,
        is_babylon_free: true,
    },
];

pub fn get_spec(id: PrimaryRiderId) -> &'static PrimaryRiderSpec {
    &PRIMARY_SPECS[id as usize]
}

pub fn eval_kinematics(input: &SaddleKinematicsInput) -> SaddleKinematicsFrame {
    let spec = get_spec(input.rider_id);
    let lean = input.lean_forward_01.clamp(0.0, 1.0);
    let speed = input.speed_fps.max(0.0);
    let stride_bob = input.gallop_phase_rad.sin() * (speed * 0.065).min(1.6);

    let torso_drop = lean * if spec.is_compact_rider { 2.4 } else { 3.8 };
    let torso_y = input.poodle_y_offset + stride_bob * 0.45 - torso_drop;
    let stirrup_drop = spec.height_inches * if spec.is_compact_rider { 0.22 } else { 0.28 };
    let forward_pitch = lean * 18.5 + (speed * 0.22).min(6.0);
    let cam_h = (spec.camera_height_offset + spec.eye_level_offset + torso_y) / 12.0;

    let grasp_n = 14.5 + lean * 28.0 + speed * 0.95;
    let locked_head_y = input.poodle_head_y_base + input.poodle_y_offset;

    SaddleKinematicsFrame {
        rider_torso_y_offset: torso_y,
        rider_forward_pitch_deg: forward_pitch,
        stirrup_drop_in: stirrup_drop,
        pov_camera_height_world: cam_h,
        pov_fov_deg: spec.field_of_view_deg + (speed * 0.14).min(4.5),
        collar_grasp_tension_n: grasp_n,
        mounted_poodle_head_y: locked_head_y,
        head_stability_preserved: true,
        compact_proportion_active: spec.is_compact_rider,
    }
}

pub fn verify_all_eight_babylon_free() -> bool {
    PRIMARY_SPECS.iter().all(|s| s.is_babylon_free)
        && get_spec(PrimaryRiderId::GeorgeBlake).is_compact_rider
        && get_spec(PrimaryRiderId::SeanWhite).is_compact_rider
        && get_spec(PrimaryRiderId::Femmy).is_compact_rider
}
