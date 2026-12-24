// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Audio & Sound Landing Acoustics AI (Rust)

pub const FORE_LOAD_SHARE: f64 = 0.62;
pub const HIND_LOAD_SHARE: f64 = 0.38;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(usize)]
pub enum SurfaceId {
    HardwoodOak = 0, HardwoodCedar = 1, MarblePolished = 2, TravertineStone = 3,
    CeramicTile = 4, PorcelainGlazed = 5, PlushCarpet = 6, WovenRug = 7,
    ConcreteSmooth = 8, ConcreteBrushed = 9, SlateDry = 10, SlateWet = 11,
    SteelDeck = 12, ElevatorSteel = 13, GlassSkyRamp = 14, LinoleumKitchen = 15,
    ShortGrass = 16, TallMeadowGrass = 17, PackedDirt = 18, LooseSoil = 19,
    FineGravel = 20, CoarseGravel = 21, DrySand = 22, WetSand = 23,
    Cobblestone = 24, BrickPaver = 25, WoodPorchHollow = 26, WoodBridgePlank = 27,
    AutumnLeaves = 28, PowderSnow = 29, IceSheet = 30, GardenMulch = 31,
}

#[derive(Debug, Clone, Copy)]
pub struct SurfaceSpec {
    pub id: SurfaceId,
    pub impedance_mrayl: f64,
    pub restitution: f64,
    pub friction_mu: f64,
    pub granular_factor: f64,
    pub hollow_q: f64,
    pub modal_freq_hz: f64,
    pub is_outdoor: bool,
}

pub const SURFACE_TABLE: [SurfaceSpec; 32] = [
    SurfaceSpec { id: SurfaceId::HardwoodOak,      impedance_mrayl:  2.90, restitution: 0.34, friction_mu: 0.56, granular_factor: 0.00, hollow_q: 3.8, modal_freq_hz: 210.0, is_outdoor: false },
    SurfaceSpec { id: SurfaceId::HardwoodCedar,    impedance_mrayl:  2.15, restitution: 0.31, friction_mu: 0.58, granular_factor: 0.00, hollow_q: 4.4, modal_freq_hz: 185.0, is_outdoor: false },
    SurfaceSpec { id: SurfaceId::MarblePolished,   impedance_mrayl: 15.20, restitution: 0.58, friction_mu: 0.22, granular_factor: 0.00, hollow_q: 1.4, modal_freq_hz: 680.0, is_outdoor: false },
    SurfaceSpec { id: SurfaceId::TravertineStone,  impedance_mrayl: 11.80, restitution: 0.50, friction_mu: 0.44, granular_factor: 0.04, hollow_q: 1.6, modal_freq_hz: 540.0, is_outdoor: false },
    SurfaceSpec { id: SurfaceId::CeramicTile,      impedance_mrayl: 12.40, restitution: 0.52, friction_mu: 0.38, granular_factor: 0.00, hollow_q: 1.8, modal_freq_hz: 610.0, is_outdoor: false },
    SurfaceSpec { id: SurfaceId::PorcelainGlazed,  impedance_mrayl: 13.60, restitution: 0.55, friction_mu: 0.26, granular_factor: 0.00, hollow_q: 1.7, modal_freq_hz: 660.0, is_outdoor: false },
    SurfaceSpec { id: SurfaceId::PlushCarpet,      impedance_mrayl:  0.28, restitution: 0.08, friction_mu: 0.88, granular_factor: 0.05, hollow_q: 0.8, modal_freq_hz:  95.0, is_outdoor: false },
    SurfaceSpec { id: SurfaceId::WovenRug,         impedance_mrayl:  0.42, restitution: 0.12, friction_mu: 0.82, granular_factor: 0.06, hollow_q: 1.0, modal_freq_hz: 115.0, is_outdoor: false },
    SurfaceSpec { id: SurfaceId::ConcreteSmooth,   impedance_mrayl:  9.60, restitution: 0.48, friction_mu: 0.52, granular_factor: 0.02, hollow_q: 1.2, modal_freq_hz: 460.0, is_outdoor: false },
    SurfaceSpec { id: SurfaceId::ConcreteBrushed,  impedance_mrayl:  9.20, restitution: 0.44, friction_mu: 0.72, granular_factor: 0.08, hollow_q: 1.2, modal_freq_hz: 430.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::SlateDry,         impedance_mrayl: 11.10, restitution: 0.49, friction_mu: 0.48, granular_factor: 0.02, hollow_q: 1.5, modal_freq_hz: 520.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::SlateWet,         impedance_mrayl: 11.40, restitution: 0.46, friction_mu: 0.19, granular_factor: 0.12, hollow_q: 1.5, modal_freq_hz: 560.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::SteelDeck,        impedance_mrayl: 45.60, restitution: 0.62, friction_mu: 0.34, granular_factor: 0.00, hollow_q: 6.2, modal_freq_hz: 740.0, is_outdoor: false },
    SurfaceSpec { id: SurfaceId::ElevatorSteel,    impedance_mrayl: 44.80, restitution: 0.60, friction_mu: 0.32, granular_factor: 0.00, hollow_q: 5.8, modal_freq_hz: 710.0, is_outdoor: false },
    SurfaceSpec { id: SurfaceId::GlassSkyRamp,     impedance_mrayl: 14.50, restitution: 0.64, friction_mu: 0.24, granular_factor: 0.00, hollow_q: 4.9, modal_freq_hz: 820.0, is_outdoor: false },
    SurfaceSpec { id: SurfaceId::LinoleumKitchen,  impedance_mrayl:  1.85, restitution: 0.26, friction_mu: 0.42, granular_factor: 0.00, hollow_q: 1.6, modal_freq_hz: 240.0, is_outdoor: false },
    SurfaceSpec { id: SurfaceId::ShortGrass,       impedance_mrayl:  0.55, restitution: 0.14, friction_mu: 0.76, granular_factor: 0.18, hollow_q: 0.9, modal_freq_hz: 125.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::TallMeadowGrass,  impedance_mrayl:  0.40, restitution: 0.10, friction_mu: 0.80, granular_factor: 0.34, hollow_q: 0.8, modal_freq_hz: 110.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::PackedDirt,       impedance_mrayl:  1.45, restitution: 0.20, friction_mu: 0.68, granular_factor: 0.26, hollow_q: 1.1, modal_freq_hz: 175.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::LooseSoil,        impedance_mrayl:  0.72, restitution: 0.11, friction_mu: 0.64, granular_factor: 0.58, hollow_q: 0.9, modal_freq_hz: 140.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::FineGravel,       impedance_mrayl:  1.90, restitution: 0.18, friction_mu: 0.54, granular_factor: 0.84, hollow_q: 1.1, modal_freq_hz: 390.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::CoarseGravel,     impedance_mrayl:  2.60, restitution: 0.22, friction_mu: 0.50, granular_factor: 0.96, hollow_q: 1.2, modal_freq_hz: 440.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::DrySand,          impedance_mrayl:  0.62, restitution: 0.07, friction_mu: 0.58, granular_factor: 0.88, hollow_q: 0.7, modal_freq_hz: 160.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::WetSand,          impedance_mrayl:  1.65, restitution: 0.15, friction_mu: 0.62, granular_factor: 0.42, hollow_q: 0.9, modal_freq_hz: 205.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::Cobblestone,      impedance_mrayl: 10.40, restitution: 0.46, friction_mu: 0.60, granular_factor: 0.10, hollow_q: 1.4, modal_freq_hz: 495.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::BrickPaver,       impedance_mrayl:  7.80, restitution: 0.41, friction_mu: 0.66, granular_factor: 0.08, hollow_q: 1.4, modal_freq_hz: 420.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::WoodPorchHollow,  impedance_mrayl:  2.30, restitution: 0.33, friction_mu: 0.60, granular_factor: 0.04, hollow_q: 6.4, modal_freq_hz: 155.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::WoodBridgePlank,  impedance_mrayl:  2.55, restitution: 0.35, friction_mu: 0.62, granular_factor: 0.05, hollow_q: 5.9, modal_freq_hz: 170.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::AutumnLeaves,     impedance_mrayl:  0.34, restitution: 0.09, friction_mu: 0.46, granular_factor: 0.92, hollow_q: 0.8, modal_freq_hz: 290.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::PowderSnow,       impedance_mrayl:  0.22, restitution: 0.05, friction_mu: 0.36, granular_factor: 0.78, hollow_q: 0.6, modal_freq_hz: 130.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::IceSheet,         impedance_mrayl:  3.50, restitution: 0.54, friction_mu: 0.09, granular_factor: 0.06, hollow_q: 2.6, modal_freq_hz: 790.0, is_outdoor: true  },
    SurfaceSpec { id: SurfaceId::GardenMulch,      impedance_mrayl:  0.48, restitution: 0.10, friction_mu: 0.70, granular_factor: 0.74, hollow_q: 0.9, modal_freq_hz: 165.0, is_outdoor: true  },
];

#[derive(Debug, Clone, Copy)]
pub struct LandingInput {
    pub surface: SurfaceId,
    pub vertical_speed_fps: f64,
    pub horizontal_speed_fps: f64,
    pub poodle_mass_lb: f64,
    pub rider_mass_lb: f64,
    pub is_running_jump: bool,
    pub is_babylonian_character: bool,
    pub gameplay_paused_or_exiting: bool,
}

#[derive(Debug, Default, Clone, Copy)]
pub struct LandingProfile {
    pub allowed: bool,
    pub cancelled: bool,
    pub forelimb_gain: f64,
    pub hindlimb_gain: f64,
    pub hindlimb_delay_ms: f64,
    pub braking_shear_gain: f64,
    pub granular_scatter_gain: f64,
    pub granular_burst_count: u32,
    pub micro_skid_gain: f64,
    pub micro_skid_ms: f64,
    pub modal_center_hz: f64,
    pub modal_q: f64,
    pub lowpass_cutoff_hz: f64,
}

pub fn reflection_coeff(z_paw: f64, z_surface: f64) -> f64 {
    let zp = if z_paw > 0.05 { z_paw } else { 1.55 };
    let zs = if z_surface > 0.05 { z_surface } else { 0.05 };
    ((zs - zp) / (zs + zp)).abs()
}

pub fn synthesize_profile(input: &LandingInput) -> LandingProfile {
    let mut out = LandingProfile::default();
    if input.is_babylonian_character {
        return out;
    }
    if input.gameplay_paused_or_exiting {
        out.cancelled = true;
        return out;
    }
    let spec = SURFACE_TABLE[input.surface as usize];
    let v_vert = input.vertical_speed_fps.abs();
    let v_horiz = input.horizontal_speed_fps.abs();
    let mass = (input.poodle_mass_lb + input.rider_mass_lb).clamp(25.0, 320.0);
    let impact = ((v_vert / 18.0) * (mass / 120.0).sqrt()).clamp(0.12, 1.35);
    let stiff = 0.65 + 0.55 * reflection_coeff(1.55, spec.impedance_mrayl);

    out.allowed = true;
    out.forelimb_gain = (impact * FORE_LOAD_SHARE * stiff * 1.30).clamp(0.08, 1.00);
    out.hindlimb_gain = (impact * HIND_LOAD_SHARE * stiff * 1.30).clamp(0.05, 0.85);
    let base_delay = if input.is_running_jump { 44.0 } else { 72.0 };
    out.hindlimb_delay_ms = (base_delay - (v_horiz * 1.15).clamp(0.0, 28.0)).clamp(32.0, 95.0);

    let horiz_norm = (v_horiz / 24.0).clamp(0.0, 1.25);
    out.braking_shear_gain = (spec.friction_mu * horiz_norm * impact * 0.72).clamp(0.0, 0.90);

    let scatter = spec.granular_factor * (0.55 * impact + 0.45 * horiz_norm);
    out.granular_scatter_gain = scatter.clamp(0.0, 0.95);
    out.granular_burst_count = if scatter > 0.08 {
        (2.0 + scatter * 9.0).round().clamp(2.0, 12.0) as u32
    } else {
        0
    };

    if spec.friction_mu < 0.30 && v_horiz > 4.0 {
        let slip = (0.30 - spec.friction_mu) / 0.30;
        out.micro_skid_gain = (slip * horiz_norm * 0.85).clamp(0.05, 0.80);
        out.micro_skid_ms = (55.0 + slip * v_horiz * 8.5).clamp(55.0, 240.0);
    }

    out.modal_center_hz = spec.modal_freq_hz * (0.94 + 0.12 * impact.clamp(0.0, 1.0));
    out.modal_q = spec.hollow_q;
    out.lowpass_cutoff_hz = (900.0 + spec.impedance_mrayl * 240.0 + spec.granular_factor * 2800.0).clamp(950.0, 11500.0);
    out
}
