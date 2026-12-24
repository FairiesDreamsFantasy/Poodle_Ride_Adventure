// SPDX-License-Identifier: GPL-3.0-or-later

pub const ARCADE_STAFF_COUNT: usize = 8;

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ArcadeStaffGender {
    Female = 0,
    Male = 1,
}

#[derive(Clone, Copy, Debug)]
pub struct ArcadeStaffSpec {
    pub variant_id: i32,
    pub name: &'static str,
    pub gender: ArcadeStaffGender,
    pub height_feet: f64,
    pub is_babylon_free: bool,
    pub bob_freq_rad_per_ms: f64,
    pub bob_amp_px: f64,
    pub primary_hex_rgb: u32,
    pub accent_hex_rgb: u32,
}

#[derive(Clone, Copy, Debug)]
pub struct ArcadeStaffRenderPose {
    pub variant_id: i32,
    pub vertical_bob_px: f64,
    pub scaled_height_px: f64,
    pub scaled_width_px: f64,
    pub patrol_clearance_ft: f64,
    pub fits_arcade_alcove: bool,
    pub is_babylon_free: bool,
}

pub const ROSTER: [ArcadeStaffSpec; ARCADE_STAFF_COUNT] = [
    ArcadeStaffSpec {
        variant_id: 1,
        name: "Althea Rose",
        gender: ArcadeStaffGender::Female,
        height_feet: 6.2,
        is_babylon_free: true,
        bob_freq_rad_per_ms: 0.005,
        bob_amp_px: 3.0,
        primary_hex_rgb: 0x4B0082,
        accent_hex_rgb: 0xFF0055,
    },
    ArcadeStaffSpec {
        variant_id: 2,
        name: "Zola Amelia",
        gender: ArcadeStaffGender::Female,
        height_feet: 7.5,
        is_babylon_free: true,
        bob_freq_rad_per_ms: 0.005,
        bob_amp_px: 2.5,
        primary_hex_rgb: 0xFF8800,
        accent_hex_rgb: 0x00CCFF,
    },
    ArcadeStaffSpec {
        variant_id: 3,
        name: "Nesta Shoshana",
        gender: ArcadeStaffGender::Female,
        height_feet: 5.8,
        is_babylon_free: true,
        bob_freq_rad_per_ms: 0.005,
        bob_amp_px: 2.5,
        primary_hex_rgb: 0x00A86B,
        accent_hex_rgb: 0xFF2244,
    },
    ArcadeStaffSpec {
        variant_id: 4,
        name: "Chandra Priya",
        gender: ArcadeStaffGender::Female,
        height_feet: 6.9,
        is_babylon_free: true,
        bob_freq_rad_per_ms: 0.0045,
        bob_amp_px: 2.4,
        primary_hex_rgb: 0xB22222,
        accent_hex_rgb: 0xFFD700,
    },
    ArcadeStaffSpec {
        variant_id: 5,
        name: "Marcus Jah-B",
        gender: ArcadeStaffGender::Male,
        height_feet: 3.0,
        is_babylon_free: true,
        bob_freq_rad_per_ms: 0.006,
        bob_amp_px: 2.0,
        primary_hex_rgb: 0x2E8B57,
        accent_hex_rgb: 0xFFD700,
    },
    ArcadeStaffSpec {
        variant_id: 6,
        name: "Kenzo Shinto",
        gender: ArcadeStaffGender::Male,
        height_feet: 5.5,
        is_babylon_free: true,
        bob_freq_rad_per_ms: 0.005,
        bob_amp_px: 2.2,
        primary_hex_rgb: 0xFFFFFF,
        accent_hex_rgb: 0xD4AF37,
    },
    ArcadeStaffSpec {
        variant_id: 7,
        name: "Bhalendra Dev",
        gender: ArcadeStaffGender::Male,
        height_feet: 8.0,
        is_babylon_free: true,
        bob_freq_rad_per_ms: 0.004,
        bob_amp_px: 3.2,
        primary_hex_rgb: 0xFF9933,
        accent_hex_rgb: 0xFFD700,
    },
    ArcadeStaffSpec {
        variant_id: 8,
        name: "Little Rahula",
        gender: ArcadeStaffGender::Male,
        height_feet: 2.0,
        is_babylon_free: true,
        bob_freq_rad_per_ms: 0.008,
        bob_amp_px: 1.5,
        primary_hex_rgb: 0xA80000,
        accent_hex_rgb: 0xFFEA00,
    },
];

pub fn get_spec(variant_id: i32) -> Option<&'static ArcadeStaffSpec> {
    if !(1..=8).contains(&variant_id) {
        return None;
    }
    Some(&ROSTER[(variant_id - 1) as usize])
}

pub fn eval_pose(
    variant_id: i32,
    scale: f64,
    time_ms: f64,
    alcove_height_ft: f64,
) -> ArcadeStaffRenderPose {
    let Some(spec) = get_spec(variant_id) else {
        return ArcadeStaffRenderPose {
            variant_id: 0,
            vertical_bob_px: 0.0,
            scaled_height_px: 0.0,
            scaled_width_px: 0.0,
            patrol_clearance_ft: 0.0,
            fits_arcade_alcove: false,
            is_babylon_free: false,
        };
    };

    let safe_scale = scale.max(0.1);
    let phase = time_ms * spec.bob_freq_rad_per_ms;
    let bob = if spec.variant_id == 8 {
        phase.cos() * spec.bob_amp_px
    } else {
        phase.sin() * spec.bob_amp_px
    };

    let scaled_h = spec.height_feet * 17.5 * safe_scale;
    let ratio = if spec.variant_id == 8 { 0.37 } else { 0.25 };
    ArcadeStaffRenderPose {
        variant_id: spec.variant_id,
        vertical_bob_px: bob,
        scaled_height_px: scaled_h,
        scaled_width_px: scaled_h * ratio,
        patrol_clearance_ft: (spec.height_feet * 0.45).max(1.5),
        fits_arcade_alcove: (spec.height_feet + 0.5) <= alcove_height_ft,
        is_babylon_free: spec.is_babylon_free,
    }
}

pub fn verify_roster_integrity() -> bool {
    ROSTER
        .iter()
        .all(|s| s.is_babylon_free && (2.0..=8.0).contains(&s.height_feet))
}
