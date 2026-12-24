// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Surface Impact Acoustics Safe Kernel (Rust)
// Memory-safe, zero-NaN implementation of all 32 SI substrates, Hertzian impact
// contact physics, two-phase quadruped landing distribution, and Babylonian isolation.

#![allow(dead_code)]

use std::f64::consts::PI;

pub const HOOF_IMPEDANCE_RAYL: f64 = 3.28e6;
pub const PAW_YOUNGS_MODULUS_PA: f64 = 4.5e7;
pub const PAW_POISSON_RATIO: f64 = 0.42;
pub const GRAVITY_MPS2: f64 = 9.80665;
pub const FORELIMB_SHARE: f64 = 0.62;
pub const HINDLIMB_SHARE: f64 = 0.38;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u32)]
pub enum SurfaceId {
    Marble = 0,
    Hardwood = 1,
    CeramicTile = 2,
    Linoleum = 3,
    Carpet = 4,
    Terrazzo = 5,
    Slate = 6,
    Concrete = 7,
    Brick = 8,
    Glass = 9,
    MetalGrate = 10,
    SteelDeck = 11,
    RubberMat = 12,
    Cork = 13,
    Bamboo = 14,
    Tatami = 15,
    Grass = 16,
    Gravel = 17,
    Sand = 18,
    Dirt = 19,
    Mulch = 20,
    Soil = 21,
    Snow = 22,
    Ice = 23,
    Cobblestone = 24,
    Asphalt = 25,
    WoodDeck = 26,
    StonePaver = 27,
    Mud = 28,
    Moss = 29,
    WetStone = 30,
    ShallowWater = 31,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CharacterAcousticClass {
    CraftedStandardA,
    CraftedStandardAA,
    ClassicWhite,
    BabylonianIsolated,
}

#[derive(Debug, Clone, Copy)]
pub struct MaterialConstitutive {
    pub id: SurfaceId,
    pub name: &'static str,
    pub density_kg_m3: f64,
    pub youngs_modulus_pa: f64,
    pub poisson_ratio: f64,
    pub loss_factor_eta: f64,
    pub absorption_1khz: f64,
    pub kinetic_friction_mu: f64,
    pub grain_diameter_m: f64,
    pub fundamental_hz: f64,
    pub modal_ratios: [f64; 4],
    pub hollow_body: bool,
    pub low_friction: bool,
    pub granular: bool,
}

pub const MATERIALS: [MaterialConstitutive; 32] = [
    MaterialConstitutive { id: SurfaceId::Marble, name: "marble", density_kg_m3: 2710.0, youngs_modulus_pa: 5.5e10, poisson_ratio: 0.25, loss_factor_eta: 0.0045, absorption_1khz: 0.01, kinetic_friction_mu: 0.16, grain_diameter_m: 0.0, fundamental_hz: 420.0, modal_ratios: [1.0, 2.31, 3.74, 5.19], hollow_body: false, low_friction: true, granular: false },
    MaterialConstitutive { id: SurfaceId::Hardwood, name: "hardwood", density_kg_m3: 740.0, youngs_modulus_pa: 1.15e10, poisson_ratio: 0.34, loss_factor_eta: 0.022, absorption_1khz: 0.08, kinetic_friction_mu: 0.42, grain_diameter_m: 0.0, fundamental_hz: 185.0, modal_ratios: [1.0, 1.92, 3.18, 4.65], hollow_body: true, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::CeramicTile, name: "ceramic_tile", density_kg_m3: 2350.0, youngs_modulus_pa: 6.2e10, poisson_ratio: 0.22, loss_factor_eta: 0.0055, absorption_1khz: 0.02, kinetic_friction_mu: 0.19, grain_diameter_m: 0.0, fundamental_hz: 510.0, modal_ratios: [1.0, 2.18, 3.55, 4.92], hollow_body: false, low_friction: true, granular: false },
    MaterialConstitutive { id: SurfaceId::Linoleum, name: "linoleum", density_kg_m3: 1250.0, youngs_modulus_pa: 1.8e9, poisson_ratio: 0.39, loss_factor_eta: 0.068, absorption_1khz: 0.06, kinetic_friction_mu: 0.38, grain_diameter_m: 0.0, fundamental_hz: 240.0, modal_ratios: [1.0, 1.76, 2.84, 4.10], hollow_body: false, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::Carpet, name: "carpet", density_kg_m3: 260.0, youngs_modulus_pa: 4.2e6, poisson_ratio: 0.45, loss_factor_eta: 0.340, absorption_1khz: 0.58, kinetic_friction_mu: 0.82, grain_diameter_m: 0.0, fundamental_hz: 92.0, modal_ratios: [1.0, 1.54, 2.22, 3.05], hollow_body: false, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::Terrazzo, name: "terrazzo", density_kg_m3: 2520.0, youngs_modulus_pa: 4.8e10, poisson_ratio: 0.23, loss_factor_eta: 0.0065, absorption_1khz: 0.02, kinetic_friction_mu: 0.24, grain_diameter_m: 0.0, fundamental_hz: 390.0, modal_ratios: [1.0, 2.27, 3.68, 5.12], hollow_body: false, low_friction: true, granular: false },
    MaterialConstitutive { id: SurfaceId::Slate, name: "slate", density_kg_m3: 2780.0, youngs_modulus_pa: 6.4e10, poisson_ratio: 0.24, loss_factor_eta: 0.0072, absorption_1khz: 0.02, kinetic_friction_mu: 0.31, grain_diameter_m: 0.0, fundamental_hz: 365.0, modal_ratios: [1.0, 2.22, 3.60, 4.98], hollow_body: false, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::Concrete, name: "concrete", density_kg_m3: 2400.0, youngs_modulus_pa: 3.2e10, poisson_ratio: 0.20, loss_factor_eta: 0.016, absorption_1khz: 0.03, kinetic_friction_mu: 0.68, grain_diameter_m: 0.0, fundamental_hz: 290.0, modal_ratios: [1.0, 2.09, 3.41, 4.80], hollow_body: false, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::Brick, name: "brick", density_kg_m3: 1920.0, youngs_modulus_pa: 1.7e10, poisson_ratio: 0.21, loss_factor_eta: 0.024, absorption_1khz: 0.05, kinetic_friction_mu: 0.72, grain_diameter_m: 0.0, fundamental_hz: 310.0, modal_ratios: [1.0, 2.04, 3.30, 4.62], hollow_body: false, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::Glass, name: "glass", density_kg_m3: 2500.0, youngs_modulus_pa: 7.0e10, poisson_ratio: 0.22, loss_factor_eta: 0.0018, absorption_1khz: 0.01, kinetic_friction_mu: 0.15, grain_diameter_m: 0.0, fundamental_hz: 640.0, modal_ratios: [1.0, 2.41, 3.92, 5.64], hollow_body: false, low_friction: true, granular: false },
    MaterialConstitutive { id: SurfaceId::MetalGrate, name: "metal_grate", density_kg_m3: 7850.0, youngs_modulus_pa: 2.0e11, poisson_ratio: 0.29, loss_factor_eta: 0.0022, absorption_1khz: 0.02, kinetic_friction_mu: 0.56, grain_diameter_m: 0.0, fundamental_hz: 480.0, modal_ratios: [1.0, 2.75, 4.38, 6.14], hollow_body: true, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::SteelDeck, name: "steel_deck", density_kg_m3: 7850.0, youngs_modulus_pa: 2.05e11, poisson_ratio: 0.29, loss_factor_eta: 0.0028, absorption_1khz: 0.02, kinetic_friction_mu: 0.44, grain_diameter_m: 0.0, fundamental_hz: 330.0, modal_ratios: [1.0, 2.58, 4.11, 5.88], hollow_body: true, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::RubberMat, name: "rubber_mat", density_kg_m3: 1140.0, youngs_modulus_pa: 1.8e7, poisson_ratio: 0.48, loss_factor_eta: 0.210, absorption_1khz: 0.28, kinetic_friction_mu: 0.92, grain_diameter_m: 0.0, fundamental_hz: 115.0, modal_ratios: [1.0, 1.61, 2.38, 3.24], hollow_body: false, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::Cork, name: "cork", density_kg_m3: 240.0, youngs_modulus_pa: 2.5e7, poisson_ratio: 0.08, loss_factor_eta: 0.165, absorption_1khz: 0.34, kinetic_friction_mu: 0.62, grain_diameter_m: 0.0, fundamental_hz: 148.0, modal_ratios: [1.0, 1.68, 2.52, 3.46], hollow_body: false, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::Bamboo, name: "bamboo", density_kg_m3: 680.0, youngs_modulus_pa: 1.5e10, poisson_ratio: 0.32, loss_factor_eta: 0.019, absorption_1khz: 0.07, kinetic_friction_mu: 0.39, grain_diameter_m: 0.0, fundamental_hz: 225.0, modal_ratios: [1.0, 1.98, 3.27, 4.74], hollow_body: true, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::Tatami, name: "tatami", density_kg_m3: 320.0, youngs_modulus_pa: 1.4e7, poisson_ratio: 0.36, loss_factor_eta: 0.245, absorption_1khz: 0.46, kinetic_friction_mu: 0.64, grain_diameter_m: 0.0, fundamental_hz: 112.0, modal_ratios: [1.0, 1.59, 2.33, 3.19], hollow_body: false, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::Grass, name: "grass", density_kg_m3: 420.0, youngs_modulus_pa: 8.5e6, poisson_ratio: 0.40, loss_factor_eta: 0.310, absorption_1khz: 0.62, kinetic_friction_mu: 0.74, grain_diameter_m: 0.002, fundamental_hz: 98.0, modal_ratios: [1.0, 1.52, 2.18, 2.94], hollow_body: false, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::Gravel, name: "gravel", density_kg_m3: 1680.0, youngs_modulus_pa: 2.4e8, poisson_ratio: 0.28, loss_factor_eta: 0.145, absorption_1khz: 0.36, kinetic_friction_mu: 0.61, grain_diameter_m: 0.014, fundamental_hz: 260.0, modal_ratios: [1.0, 1.88, 2.96, 4.21], hollow_body: false, low_friction: false, granular: true },
    MaterialConstitutive { id: SurfaceId::Sand, name: "sand", density_kg_m3: 1580.0, youngs_modulus_pa: 6.5e7, poisson_ratio: 0.31, loss_factor_eta: 0.260, absorption_1khz: 0.48, kinetic_friction_mu: 0.54, grain_diameter_m: 0.0005, fundamental_hz: 134.0, modal_ratios: [1.0, 1.64, 2.42, 3.31], hollow_body: false, low_friction: false, granular: true },
    MaterialConstitutive { id: SurfaceId::Dirt, name: "dirt", density_kg_m3: 1480.0, youngs_modulus_pa: 9.2e7, poisson_ratio: 0.32, loss_factor_eta: 0.215, absorption_1khz: 0.42, kinetic_friction_mu: 0.66, grain_diameter_m: 0.0012, fundamental_hz: 152.0, modal_ratios: [1.0, 1.70, 2.55, 3.58], hollow_body: false, low_friction: false, granular: true },
    MaterialConstitutive { id: SurfaceId::Mulch, name: "mulch", density_kg_m3: 460.0, youngs_modulus_pa: 1.2e7, poisson_ratio: 0.35, loss_factor_eta: 0.295, absorption_1khz: 0.56, kinetic_friction_mu: 0.69, grain_diameter_m: 0.022, fundamental_hz: 126.0, modal_ratios: [1.0, 1.63, 2.44, 3.37], hollow_body: false, low_friction: false, granular: true },
    MaterialConstitutive { id: SurfaceId::Soil, name: "soil", density_kg_m3: 1360.0, youngs_modulus_pa: 5.4e7, poisson_ratio: 0.34, loss_factor_eta: 0.255, absorption_1khz: 0.49, kinetic_friction_mu: 0.71, grain_diameter_m: 0.0008, fundamental_hz: 130.0, modal_ratios: [1.0, 1.66, 2.48, 3.41], hollow_body: false, low_friction: false, granular: true },
    MaterialConstitutive { id: SurfaceId::Snow, name: "snow", density_kg_m3: 310.0, youngs_modulus_pa: 5.2e6, poisson_ratio: 0.26, loss_factor_eta: 0.380, absorption_1khz: 0.78, kinetic_friction_mu: 0.22, grain_diameter_m: 0.0018, fundamental_hz: 86.0, modal_ratios: [1.0, 1.48, 2.11, 2.86], hollow_body: false, low_friction: true, granular: true },
    MaterialConstitutive { id: SurfaceId::Ice, name: "ice", density_kg_m3: 917.0, youngs_modulus_pa: 9.1e9, poisson_ratio: 0.33, loss_factor_eta: 0.0095, absorption_1khz: 0.03, kinetic_friction_mu: 0.07, grain_diameter_m: 0.0, fundamental_hz: 445.0, modal_ratios: [1.0, 2.34, 3.81, 5.33], hollow_body: false, low_friction: true, granular: false },
    MaterialConstitutive { id: SurfaceId::Cobblestone, name: "cobblestone", density_kg_m3: 2580.0, youngs_modulus_pa: 4.4e10, poisson_ratio: 0.24, loss_factor_eta: 0.011, absorption_1khz: 0.04, kinetic_friction_mu: 0.64, grain_diameter_m: 0.0, fundamental_hz: 340.0, modal_ratios: [1.0, 2.14, 3.49, 4.86], hollow_body: false, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::Asphalt, name: "asphalt", density_kg_m3: 2320.0, youngs_modulus_pa: 1.1e10, poisson_ratio: 0.30, loss_factor_eta: 0.042, absorption_1khz: 0.06, kinetic_friction_mu: 0.78, grain_diameter_m: 0.0, fundamental_hz: 245.0, modal_ratios: [1.0, 1.95, 3.12, 4.44], hollow_body: false, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::WoodDeck, name: "wood_deck", density_kg_m3: 620.0, youngs_modulus_pa: 9.8e9, poisson_ratio: 0.35, loss_factor_eta: 0.028, absorption_1khz: 0.11, kinetic_friction_mu: 0.51, grain_diameter_m: 0.0, fundamental_hz: 162.0, modal_ratios: [1.0, 1.86, 3.04, 4.42], hollow_body: true, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::StonePaver, name: "stone_paver", density_kg_m3: 2480.0, youngs_modulus_pa: 3.9e10, poisson_ratio: 0.23, loss_factor_eta: 0.013, absorption_1khz: 0.04, kinetic_friction_mu: 0.67, grain_diameter_m: 0.0, fundamental_hz: 355.0, modal_ratios: [1.0, 2.16, 3.52, 4.91], hollow_body: false, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::Mud, name: "mud", density_kg_m3: 1720.0, youngs_modulus_pa: 3.1e6, poisson_ratio: 0.46, loss_factor_eta: 0.420, absorption_1khz: 0.54, kinetic_friction_mu: 0.29, grain_diameter_m: 0.0002, fundamental_hz: 82.0, modal_ratios: [1.0, 1.44, 2.02, 2.74], hollow_body: false, low_friction: true, granular: false },
    MaterialConstitutive { id: SurfaceId::Moss, name: "moss", density_kg_m3: 290.0, youngs_modulus_pa: 3.6e6, poisson_ratio: 0.41, loss_factor_eta: 0.360, absorption_1khz: 0.72, kinetic_friction_mu: 0.58, grain_diameter_m: 0.0, fundamental_hz: 88.0, modal_ratios: [1.0, 1.49, 2.14, 2.89], hollow_body: false, low_friction: false, granular: false },
    MaterialConstitutive { id: SurfaceId::WetStone, name: "wet_stone", density_kg_m3: 2640.0, youngs_modulus_pa: 5.1e10, poisson_ratio: 0.24, loss_factor_eta: 0.0085, absorption_1khz: 0.02, kinetic_friction_mu: 0.21, grain_diameter_m: 0.0, fundamental_hz: 385.0, modal_ratios: [1.0, 2.24, 3.64, 5.06], hollow_body: false, low_friction: true, granular: false },
    MaterialConstitutive { id: SurfaceId::ShallowWater, name: "shallow_water", density_kg_m3: 998.0, youngs_modulus_pa: 2.2e9, poisson_ratio: 0.49, loss_factor_eta: 0.480, absorption_1khz: 0.12, kinetic_friction_mu: 0.18, grain_diameter_m: 0.0, fundamental_hz: 210.0, modal_ratios: [1.0, 1.72, 2.68, 3.85], hollow_body: false, low_friction: true, granular: false },
];

#[derive(Debug, Clone, Copy)]
pub struct ModalVoice {
    pub freq_hz: f64,
    pub decay_s: f64,
    pub gain: f64,
    pub q_factor: f64,
}

#[derive(Debug, Clone, Copy)]
pub struct LimbPhase {
    pub onset_delay_s: f64,
    pub peak_force_n: f64,
    pub hertz_contact_s: f64,
    pub energy_joules: f64,
    pub transient_gain: f64,
    pub transient_cutoff_hz: f64,
    pub modes: [ModalVoice; 4],
}

#[derive(Debug, Clone, Copy)]
pub struct LandingSolution {
    pub surface_id: SurfaceId,
    pub longitudinal_speed_mps: f64,
    pub acoustic_impedance_rayl: f64,
    pub transmission_coeff: f64,
    pub forelimb: LimbPhase,
    pub hindlimb: LimbPhase,
    pub skid_active: bool,
    pub skid_duration_s: f64,
}

fn clamp_finite(x: f64, lo: f64, hi: f64) -> f64 {
    if !x.is_finite() { lo } else { x.clamp(lo, hi) }
}

pub fn material_for(id: SurfaceId) -> &'static MaterialConstitutive {
    &MATERIALS[id as usize]
}

pub fn longitudinal_speed(mat: &MaterialConstitutive) -> f64 {
    let nu = clamp_finite(mat.poisson_ratio, 0.0, 0.495);
    let factor = (1.0 - nu) / ((1.0 + nu) * (1.0 - 2.0 * nu));
    clamp_finite((mat.youngs_modulus_pa * factor / mat.density_kg_m3).sqrt(), 45.0, 6800.0)
}

pub fn impedance_transmission(z1: f64, z2: f64) -> f64 {
    if !z1.is_finite() || !z2.is_finite() || z1 <= 0.0 || z2 <= 0.0 {
        return 0.0;
    }
    let s = z1 + z2;
    clamp_finite((4.0 * z1 * z2) / (s * s), 0.0, 1.0)
}

pub fn effective_modulus(e_surface: f64, nu_surface: f64) -> f64 {
    let es = clamp_finite(e_surface, 1.0e5, 5.0e11);
    let nus = clamp_finite(nu_surface, 0.0, 0.495);
    let inv = ((1.0 - PAW_POISSON_RATIO * PAW_POISSON_RATIO) / PAW_YOUNGS_MODULUS_PA)
        + ((1.0 - nus * nus) / es);
    if inv <= 1.0e-15 { PAW_YOUNGS_MODULUS_PA } else { 1.0 / inv }
}

pub fn hertz_contact_time(mass_kg: f64, v_vert: f64, radius_m: f64, e_star: f64) -> f64 {
    let m = clamp_finite(mass_kg, 2.0, 250.0);
    let v = clamp_finite(v_vert.abs(), 0.15, 20.0);
    let r = clamp_finite(radius_m, 0.015, 0.12);
    let e = clamp_finite(e_star, 1.0e5, 1.0e11);
    clamp_finite(2.87 * ((m * m) / (r * e * e * v)).powf(0.2), 0.0015, 0.045)
}

pub fn solve_landing(
    surface_id: SurfaceId,
    character_class: CharacterAcousticClass,
    mass_kg: f64,
    v_vert_mps: f64,
    v_horiz_mps: f64,
    paw_radius_m: f64,
    wetness: f64,
) -> Result<LandingSolution, &'static str> {
    if character_class == CharacterAcousticClass::BabylonianIsolated {
        return Err("Babylonian character blocked from crafted surface landing physics");
    }

    let mat = material_for(surface_id);
    let m = clamp_finite(mass_kg, 8.0, 180.0);
    let vv = clamp_finite(v_vert_mps.abs(), 0.25, 14.0);
    let vh = clamp_finite(v_horiz_mps.abs(), 0.0, 16.0);
    let wet = clamp_finite(wetness, 0.0, 1.0);

    let c_long = longitudinal_speed(mat);
    let z_surf = mat.density_kg_m3 * c_long;
    let trans = impedance_transmission(HOOF_IMPEDANCE_RAYL, z_surf);
    let e_star = effective_modulus(mat.youngs_modulus_pa, mat.poisson_ratio);

    let speed_factor = clamp_finite(1.0 - (vh / 18.0), 0.35, 1.0);
    let hind_delay = clamp_finite(0.032 + 0.056 * speed_factor, 0.032, 0.088);

    let build_phase = |limb_mass: f64, v: f64, delay: f64| -> LimbPhase {
        let tau = hertz_contact_time(limb_mass, v, paw_radius_m, e_star);
        let energy = 0.5 * limb_mass * v * v;
        let peak_force = (PI * limb_mass * v) / (2.0 * tau);
        let hardness = clamp_finite((mat.youngs_modulus_pa / 1.0e6).log10() / 5.5, 0.08, 1.0);
        let t_gain = clamp_finite((energy / 180.0).sqrt() * (0.35 + 0.65 * trans), 0.05, 1.0);
        let cutoff = clamp_finite((0.65 / tau) * (0.65 + 1.15 * hardness) * (1.0 - 0.18 * wet), 240.0, 9200.0);
        let mut modes = [ModalVoice { freq_hz: 100.0, decay_s: 0.05, gain: 0.01, q_factor: 2.0 }; 4];
        for (i, ratio) in mat.modal_ratios.iter().enumerate() {
            let f_hz = clamp_finite(mat.fundamental_hz * ratio * (1.0 - 0.04 * wet), 48.0, 11500.0);
            let eta = clamp_finite(mat.loss_factor_eta * (1.0 + 0.35 * (i as f64) + 0.25 * wet), 0.0015, 0.75);
            let mut weight = (1.0 / (1.0 + 0.55 * (i as f64))) * (1.0 - 0.55 * mat.absorption_1khz);
            if mat.hollow_body && i == 0 {
                weight *= 1.32;
            }
            modes[i] = ModalVoice {
                freq_hz: f_hz,
                decay_s: clamp_finite(2.2 / (f_hz * eta), 0.012, 0.68),
                gain: clamp_finite(t_gain * weight * 0.62, 0.005, 0.85),
                q_factor: clamp_finite(1.0 / eta, 1.4, 320.0),
            };
        }
        LimbPhase {
            onset_delay_s: delay,
            peak_force_n: peak_force,
            hertz_contact_s: tau,
            energy_joules: energy,
            transient_gain: t_gain,
            transient_cutoff_hz: cutoff,
            modes,
        }
    };

    let mu_eff = clamp_finite(mat.kinetic_friction_mu * (1.0 - 0.38 * wet), 0.04, 0.98);
    let skid_active = vh >= 1.4 && (mu_eff < 0.34 || mat.low_friction);
    let skid_duration_s = if skid_active {
        clamp_finite((vh * 0.28) / (mu_eff * GRAVITY_MPS2 + 0.5), 0.035, 0.42)
    } else {
        0.0
    };

    Ok(LandingSolution {
        surface_id,
        longitudinal_speed_mps: c_long,
        acoustic_impedance_rayl: z_surf,
        transmission_coeff: trans,
        forelimb: build_phase(m * FORELIMB_SHARE, vv, 0.0),
        hindlimb: build_phase(m * HINDLIMB_SHARE, vv * 0.92, hind_delay),
        skid_active,
        skid_duration_s,
    })
}
