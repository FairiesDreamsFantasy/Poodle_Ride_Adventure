// SPDX-License-Identifier: GPL-3.0-or-later
pub const ANNINNE_PAD_RGB: u32 = 0xB83A14;

#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum GroundClass {
    StoneRigid = 0,
    Hardwood = 1,
    Turf = 2,
    PackedDirt = 3,
    SandMulch = 4,
    Mud = 5,
    Snow = 6,
    ShallowWater = 7,
}

#[derive(Copy, Clone, Debug)]
pub struct BekkerSoilParams {
    pub ground_class: GroundClass,
    pub k_c_kpa_per_mn: f64,
    pub k_phi_kpa_per_mn1: f64,
    pub exponent_n: f64,
    pub retention_alpha: f64,
    pub splashes: bool,
}

pub const SOIL_TABLE: [BekkerSoilParams; 8] = [
    BekkerSoilParams { ground_class: GroundClass::StoneRigid, k_c_kpa_per_mn: 1800.0, k_phi_kpa_per_mn1: 24000.0, exponent_n: 1.00, retention_alpha: 0.00, splashes: false },
    BekkerSoilParams { ground_class: GroundClass::Hardwood, k_c_kpa_per_mn: 1200.0, k_phi_kpa_per_mn1: 16000.0, exponent_n: 1.00, retention_alpha: 0.02, splashes: false },
    BekkerSoilParams { ground_class: GroundClass::Turf, k_c_kpa_per_mn: 35.0, k_phi_kpa_per_mn1: 720.0, exponent_n: 0.85, retention_alpha: 0.35, splashes: false },
    BekkerSoilParams { ground_class: GroundClass::PackedDirt, k_c_kpa_per_mn: 28.0, k_phi_kpa_per_mn1: 540.0, exponent_n: 0.82, retention_alpha: 0.55, splashes: false },
    BekkerSoilParams { ground_class: GroundClass::SandMulch, k_c_kpa_per_mn: 6.4, k_phi_kpa_per_mn1: 180.0, exponent_n: 1.10, retention_alpha: 0.82, splashes: false },
    BekkerSoilParams { ground_class: GroundClass::Mud, k_c_kpa_per_mn: 4.2, k_phi_kpa_per_mn1: 68.0, exponent_n: 0.68, retention_alpha: 0.94, splashes: true },
    BekkerSoilParams { ground_class: GroundClass::Snow, k_c_kpa_per_mn: 5.1, k_phi_kpa_per_mn1: 115.0, exponent_n: 1.25, retention_alpha: 0.90, splashes: false },
    BekkerSoilParams { ground_class: GroundClass::ShallowWater, k_c_kpa_per_mn: 1.2, k_phi_kpa_per_mn1: 24.0, exponent_n: 0.55, retention_alpha: 0.05, splashes: true },
];

#[derive(Copy, Clone, Debug)]
pub struct PawImpression {
    pub ground_class: GroundClass,
    pub sinkage_mm: f64,
    pub contact_pressure_kpa: f64,
    pub pad_roundness: f64,
    pub pad_hex_rgb: u32,
    pub scatter_velocity_mps: f64,
    pub stamped: bool,
}

pub fn compute_impression(
    gc: GroundClass,
    normal_force_n: f64,
    paw_width_m: f64,
    is_anninne_amelia: bool,
    pause_or_exit_guard: bool,
) -> PawImpression {
    let roundness = if is_anninne_amelia { 0.94 } else { 0.72 };
    let rgb = if is_anninne_amelia { ANNINNE_PAD_RGB } else { 0x2B2420 };
    if pause_or_exit_guard || normal_force_n <= 0.0 {
        return PawImpression { ground_class: gc, sinkage_mm: 0.0, contact_pressure_kpa: 0.0, pad_roundness: roundness, pad_hex_rgb: rgb, scatter_velocity_mps: 0.0, stamped: false };
    }
    let soil = SOIL_TABLE[gc as usize];
    let b = paw_width_m.clamp(0.025, 0.14);
    let p_kpa = (normal_force_n / (b * b * 1.12)) * 0.001;
    let mod_eq = (soil.k_c_kpa_per_mn / b + soil.k_phi_kpa_per_mn1).max(1.0);
    let z_mm = ((p_kpa / mod_eq).max(0.0).powf(1.0 / soil.exponent_n.max(0.35)) * 1000.0).min(34.0);
    let eff = z_mm * (0.25 + 0.75 * soil.retention_alpha);
    let scatter = if soil.splashes {
        (0.14 * normal_force_n.max(0.0).sqrt()).min(3.8)
    } else {
        soil.retention_alpha * (0.06 * normal_force_n.max(0.0).sqrt()).min(2.2)
    };
    PawImpression {
        ground_class: gc,
        sinkage_mm: eff,
        contact_pressure_kpa: p_kpa,
        pad_roundness: roundness,
        pad_hex_rgb: rgb,
        scatter_velocity_mps: scatter,
        stamped: eff > 0.15 || soil.splashes,
    }
}
