// SPDX-License-Identifier: GPL-3.0-or-later
pub const PRA_PDL_JUMP_GRAVITY_MPS2: f64 = 9.80665;
pub const PRA_PDL_JUMP_FORELIMB_SHARE: f64 = 0.62;
pub const PRA_PDL_JUMP_HINDLIMB_SHARE: f64 = 0.38;
pub const PRA_PDL_JUMP_V_REF_MPS: f64 = 8.60;

#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum JumpKind {
    Standing = 0,
    StandardForward = 1,
    Running = 2,
}

#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum SurfaceId {
    FoyerMarble = 0,
    Porcelain = 1,
    OakHardwood = 2,
    PinePlank = 3,
    SlateStone = 4,
    Granite = 5,
    BrickCourtyard = 6,
    GrassMeadow = 7,
    GardenMulch = 8,
    PackedDirt = 9,
    LooseGravel = 10,
    Sand = 11,
    SnowPack = 12,
    IceSheet = 13,
    Mud = 14,
    CarpetLow = 15,
    CarpetPlush = 16,
    RubberMat = 17,
    SteelElevator = 18,
    TarcistSkyRamp = 19,
    Concrete = 20,
    Cobblestone = 21,
    MossyStone = 22,
    TerracottaTile = 23,
    CorkFloor = 24,
    Bamboo = 25,
    Asphalt = 26,
    Pebbles = 27,
    WetLeaves = 28,
    ShallowWater = 29,
    WoodenDock = 30,
    VelourCushion = 31,
}

#[derive(Copy, Clone, Debug)]
pub struct SurfaceMaterial {
    pub id: SurfaceId,
    pub impedance_rayl_1e6: f64,
    pub restitution: f64,
    pub friction_mu: f64,
    pub modal_damping: f64,
    pub indoor: bool,
    pub granular: bool,
    pub slick: bool,
}

pub const SURFACE_REGISTRY: [SurfaceMaterial; 32] = [
    SurfaceMaterial { id: SurfaceId::FoyerMarble, impedance_rayl_1e6: 10.50, restitution: 0.42, friction_mu: 0.34, modal_damping: 0.08, indoor: true, granular: false, slick: true },
    SurfaceMaterial { id: SurfaceId::Porcelain, impedance_rayl_1e6: 9.80, restitution: 0.40, friction_mu: 0.38, modal_damping: 0.09, indoor: true, granular: false, slick: true },
    SurfaceMaterial { id: SurfaceId::OakHardwood, impedance_rayl_1e6: 2.90, restitution: 0.32, friction_mu: 0.62, modal_damping: 0.22, indoor: true, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::PinePlank, impedance_rayl_1e6: 2.20, restitution: 0.28, friction_mu: 0.64, modal_damping: 0.26, indoor: true, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::SlateStone, impedance_rayl_1e6: 11.20, restitution: 0.44, friction_mu: 0.56, modal_damping: 0.07, indoor: true, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::Granite, impedance_rayl_1e6: 13.80, restitution: 0.46, friction_mu: 0.58, modal_damping: 0.06, indoor: false, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::BrickCourtyard, impedance_rayl_1e6: 7.40, restitution: 0.35, friction_mu: 0.72, modal_damping: 0.14, indoor: false, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::GrassMeadow, impedance_rayl_1e6: 0.65, restitution: 0.12, friction_mu: 0.78, modal_damping: 0.64, indoor: false, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::GardenMulch, impedance_rayl_1e6: 0.42, restitution: 0.06, friction_mu: 0.74, modal_damping: 0.78, indoor: false, granular: true, slick: false },
    SurfaceMaterial { id: SurfaceId::PackedDirt, impedance_rayl_1e6: 1.85, restitution: 0.16, friction_mu: 0.75, modal_damping: 0.48, indoor: false, granular: true, slick: false },
    SurfaceMaterial { id: SurfaceId::LooseGravel, impedance_rayl_1e6: 1.35, restitution: 0.10, friction_mu: 0.66, modal_damping: 0.68, indoor: false, granular: true, slick: false },
    SurfaceMaterial { id: SurfaceId::Sand, impedance_rayl_1e6: 0.92, restitution: 0.05, friction_mu: 0.62, modal_damping: 0.82, indoor: false, granular: true, slick: false },
    SurfaceMaterial { id: SurfaceId::SnowPack, impedance_rayl_1e6: 0.58, restitution: 0.07, friction_mu: 0.44, modal_damping: 0.76, indoor: false, granular: true, slick: false },
    SurfaceMaterial { id: SurfaceId::IceSheet, impedance_rayl_1e6: 3.10, restitution: 0.48, friction_mu: 0.09, modal_damping: 0.05, indoor: false, granular: false, slick: true },
    SurfaceMaterial { id: SurfaceId::Mud, impedance_rayl_1e6: 0.75, restitution: 0.04, friction_mu: 0.38, modal_damping: 0.86, indoor: false, granular: true, slick: false },
    SurfaceMaterial { id: SurfaceId::CarpetLow, impedance_rayl_1e6: 0.85, restitution: 0.14, friction_mu: 0.84, modal_damping: 0.58, indoor: true, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::CarpetPlush, impedance_rayl_1e6: 0.48, restitution: 0.09, friction_mu: 0.88, modal_damping: 0.74, indoor: true, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::RubberMat, impedance_rayl_1e6: 1.45, restitution: 0.36, friction_mu: 0.92, modal_damping: 0.44, indoor: true, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::SteelElevator, impedance_rayl_1e6: 45.00, restitution: 0.52, friction_mu: 0.48, modal_damping: 0.04, indoor: true, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::TarcistSkyRamp, impedance_rayl_1e6: 18.40, restitution: 0.39, friction_mu: 0.68, modal_damping: 0.11, indoor: true, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::Concrete, impedance_rayl_1e6: 8.10, restitution: 0.38, friction_mu: 0.76, modal_damping: 0.10, indoor: false, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::Cobblestone, impedance_rayl_1e6: 9.10, restitution: 0.36, friction_mu: 0.70, modal_damping: 0.12, indoor: false, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::MossyStone, impedance_rayl_1e6: 4.60, restitution: 0.24, friction_mu: 0.46, modal_damping: 0.32, indoor: false, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::TerracottaTile, impedance_rayl_1e6: 6.90, restitution: 0.34, friction_mu: 0.54, modal_damping: 0.15, indoor: true, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::CorkFloor, impedance_rayl_1e6: 0.72, restitution: 0.22, friction_mu: 0.79, modal_damping: 0.54, indoor: true, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::Bamboo, impedance_rayl_1e6: 3.15, restitution: 0.33, friction_mu: 0.58, modal_damping: 0.20, indoor: true, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::Asphalt, impedance_rayl_1e6: 7.80, restitution: 0.37, friction_mu: 0.80, modal_damping: 0.12, indoor: false, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::Pebbles, impedance_rayl_1e6: 2.10, restitution: 0.15, friction_mu: 0.60, modal_damping: 0.56, indoor: false, granular: true, slick: false },
    SurfaceMaterial { id: SurfaceId::WetLeaves, impedance_rayl_1e6: 0.52, restitution: 0.08, friction_mu: 0.28, modal_damping: 0.68, indoor: false, granular: false, slick: true },
    SurfaceMaterial { id: SurfaceId::ShallowWater, impedance_rayl_1e6: 1.48, restitution: 0.02, friction_mu: 0.24, modal_damping: 0.90, indoor: false, granular: false, slick: true },
    SurfaceMaterial { id: SurfaceId::WoodenDock, impedance_rayl_1e6: 2.55, restitution: 0.30, friction_mu: 0.65, modal_damping: 0.25, indoor: false, granular: false, slick: false },
    SurfaceMaterial { id: SurfaceId::VelourCushion, impedance_rayl_1e6: 0.36, restitution: 0.11, friction_mu: 0.85, modal_damping: 0.80, indoor: true, granular: false, slick: false },
];

#[derive(Copy, Clone, Debug)]
pub struct JumpLaunchSpec {
    pub kind: JumpKind,
    pub vx0_mps: f64,
    pub vy0_mps: f64,
    pub apex_height_m: f64,
    pub flight_time_s: f64,
    pub horizontal_range_m: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct LandingPhysics {
    pub surface: SurfaceId,
    pub touchdown_vy_mps: f64,
    pub touchdown_vx_mps: f64,
    pub forelimb_energy_j: f64,
    pub hindlimb_energy_j: f64,
    pub hindlimb_delay_s: f64,
    pub hertzian_peak_n: f64,
    pub braking_shear_n: f64,
    pub micro_skid_risk: bool,
    pub granular_scatter_active: bool,
}

pub fn get_surface(id: SurfaceId) -> SurfaceMaterial {
    SURFACE_REGISTRY[id as usize]
}

pub fn compute_launch(kind: JumpKind, is_crafted_poodle: bool, gait_period_ms: f64) -> JumpLaunchSpec {
    if !is_crafted_poodle {
        return JumpLaunchSpec {
            kind,
            vx0_mps: 0.0,
            vy0_mps: 0.0,
            apex_height_m: 0.0,
            flight_time_s: 0.0,
            horizontal_range_m: 0.0,
        };
    }
    let speed_boost = if gait_period_ms > 100.0 && gait_period_ms <= 310.0 { 1.08 } else { 1.0 };
    let (vx0_mps, vy0_mps) = match kind {
        JumpKind::Standing => (0.0, 4.35 * speed_boost),
        JumpKind::StandardForward => (4.20 * speed_boost, 4.80 * speed_boost),
        JumpKind::Running => (PRA_PDL_JUMP_V_REF_MPS * speed_boost, 5.60 * speed_boost),
    };
    let apex_height_m = (vy0_mps * vy0_mps) / (2.0 * PRA_PDL_JUMP_GRAVITY_MPS2);
    let flight_time_s = (2.0 * vy0_mps) / PRA_PDL_JUMP_GRAVITY_MPS2;
    let horizontal_range_m = vx0_mps * flight_time_s;
    JumpLaunchSpec {
        kind,
        vx0_mps,
        vy0_mps,
        apex_height_m,
        flight_time_s,
        horizontal_range_m,
    }
}

pub fn compute_landing(
    launch: &JumpLaunchSpec,
    surface_id: SurfaceId,
    mass_kg: f64,
    gait_period_ms: f64,
    pause_or_exit_guard: bool,
) -> LandingPhysics {
    let mut out = LandingPhysics {
        surface: surface_id,
        touchdown_vy_mps: 0.0,
        touchdown_vx_mps: 0.0,
        forelimb_energy_j: 0.0,
        hindlimb_energy_j: 0.0,
        hindlimb_delay_s: 0.0,
        hertzian_peak_n: 0.0,
        braking_shear_n: 0.0,
        micro_skid_risk: false,
        granular_scatter_active: false,
    };
    if pause_or_exit_guard || launch.vy0_mps <= 0.0 {
        return out;
    }
    let mat = get_surface(surface_id);
    let m = if mass_kg > 2.0 { mass_kg } else { 14.5 };
    let tg_sec = if gait_period_ms > 100.0 { gait_period_ms * 0.001 } else { 0.400 };
    out.touchdown_vy_mps = launch.vy0_mps;
    out.touchdown_vx_mps = launch.vx0_mps;
    let total_ke = 0.5 * m * (out.touchdown_vy_mps * out.touchdown_vy_mps);
    out.forelimb_energy_j = PRA_PDL_JUMP_FORELIMB_SHARE * total_ke;
    out.hindlimb_energy_j = PRA_PDL_JUMP_HINDLIMB_SHARE * total_ke;
    out.hindlimb_delay_s = tg_sec * (0.115 + 0.085 * (out.touchdown_vx_mps / PRA_PDL_JUMP_V_REF_MPS));
    let stiffness = (0.4 + 0.12 * mat.impedance_rayl_1e6) * (1.0 - 0.55 * mat.modal_damping);
    out.hertzian_peak_n = m * PRA_PDL_JUMP_GRAVITY_MPS2 + (total_ke * 650.0 * stiffness).max(0.0).sqrt();
    out.braking_shear_n = mat.friction_mu * out.hertzian_peak_n * (out.touchdown_vx_mps / PRA_PDL_JUMP_V_REF_MPS).min(1.0);
    out.micro_skid_risk = mat.slick && (out.touchdown_vx_mps > 2.5);
    out.granular_scatter_active = mat.granular;
    out
}
