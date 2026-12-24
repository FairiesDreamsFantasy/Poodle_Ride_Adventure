// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Reverb Control & Dynamic Echo Adaptation AI (Rust)

pub const FT_TO_METERS: f64 = 0.3048;
pub const SPEED_OF_SOUND_MS: f64 = 343.2;
pub const EYRING_CONSTANT: f64 = 0.161;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ZoneClass {
    EnclosedRoom,
    GrandFoyer,
    PorchOpen,
    ArchwayPortal,
    OutdoorGarden,
    MeditationHall,
    CavernStone,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CraftedPoodleEcho {
    Abigay,
    AnninneAmelia,
    Dymond,
    Abigail,
}

#[derive(Debug, Clone, Copy)]
pub struct RoomGeometry {
    pub length_ft: f64,
    pub width_ft: f64,
    pub height_ft: f64,
    pub floor_alpha: f64,
    pub wall_alpha: f64,
    pub ceiling_alpha: f64,
    pub humidity_pct: f64,
    pub open_aperture_ratio: f64,
    pub zone_class: ZoneClass,
}

#[derive(Debug, Default, Clone, Copy)]
pub struct ReverbSolution {
    pub dry_bypass: bool,
    pub volume_m3: f64,
    pub surface_area_m2: f64,
    pub mean_alpha: f64,
    pub rt60_sec: f64,
    pub predelay_ms: f64,
    pub wet_gain: f64,
    pub damping_hz: f64,
    pub schroeder_hz: f64,
    pub critical_dist_m: f64,
}

#[derive(Debug, Default, Clone, Copy)]
pub struct BarkEchoPlan {
    pub echo_active: bool,
    pub primary_delay_ms: f64,
    pub secondary_delay_ms: f64,
    pub primary_gain: f64,
    pub secondary_gain: f64,
    pub feedback_limit: f64,
}

pub fn air_attenuation_m(humidity_pct: f64) -> f64 {
    let rh = humidity_pct.clamp(10.0, 95.0);
    let dry_excess = (100.0 - rh) / 90.0;
    0.0012 + 0.0048 * dry_excess * dry_excess
}

pub fn is_dry_bypass(geom: &RoomGeometry) -> bool {
    matches!(
        geom.zone_class,
        ZoneClass::PorchOpen | ZoneClass::ArchwayPortal | ZoneClass::OutdoorGarden | ZoneClass::MeditationHall
    ) || geom.open_aperture_ratio >= 0.42
}

pub fn solve_cavity(geom: &RoomGeometry) -> ReverbSolution {
    let lx = geom.length_ft.clamp(6.0, 2000.0) * FT_TO_METERS;
    let ly = geom.width_ft.clamp(6.0, 2000.0) * FT_TO_METERS;
    let lz = geom.height_ft.clamp(7.0, 240.0) * FT_TO_METERS;

    let vol = lx * ly * lz;
    let area_floor = lx * ly;
    let area_walls = 2.0 * (lx + ly) * lz;
    let total_area = 2.0 * area_floor + area_walls;

    let a_floor = geom.floor_alpha.clamp(0.01, 0.98);
    let a_wall = geom.wall_alpha.clamp(0.01, 0.98);
    let a_ceil = geom.ceiling_alpha.clamp(0.01, 0.98);
    let open_r = geom.open_aperture_ratio.clamp(0.0, 0.95);

    let closed_alpha = (area_floor * a_floor + area_walls * a_wall + area_floor * a_ceil) / total_area;
    let eff_alpha = ((1.0 - open_r) * closed_alpha + open_r * 0.99).clamp(0.02, 0.985);

    if is_dry_bypass(geom) {
        return ReverbSolution {
            dry_bypass: true,
            volume_m3: vol,
            surface_area_m2: total_area,
            mean_alpha: eff_alpha,
            rt60_sec: 0.0,
            predelay_ms: 0.0,
            wet_gain: 0.0,
            damping_hz: 12000.0,
            schroeder_hz: 0.0,
            critical_dist_m: 1e6,
        };
    }

    let m_air = air_attenuation_m(geom.humidity_pct);
    let denom = (-total_area * (1.0 - eff_alpha).ln()) + 4.0 * m_air * vol;
    let rt60 = (if denom > 1e-6 { (EYRING_CONSTANT * vol) / denom } else { 0.25 }).clamp(0.12, 4.80);
    let mean_free_path = (4.0 * vol) / total_area;

    ReverbSolution {
        dry_bypass: false,
        volume_m3: vol,
        surface_area_m2: total_area,
        mean_alpha: eff_alpha,
        rt60_sec: rt60,
        predelay_ms: ((mean_free_path / SPEED_OF_SOUND_MS) * 1000.0).clamp(4.0, 68.0),
        wet_gain: ((1.0 - eff_alpha) * (0.14 + 0.16 * rt60.ln_1p())).clamp(0.04, 0.52),
        damping_hz: (8800.0 - eff_alpha * 5400.0 - m_air * 320000.0).clamp(1800.0, 9200.0),
        schroeder_hz: 2000.0 * (rt60 / vol).sqrt(),
        critical_dist_m: 0.057 * (vol / rt60).sqrt(),
    }
}

pub fn compute_bark_echo(poodle: CraftedPoodleEcho, sol: &ReverbSolution) -> BarkEchoPlan {
    let (d1, d2) = match poodle {
        CraftedPoodleEcho::AnninneAmelia => (120.0, 250.0),
        _ => (150.0, 300.0),
    };
    if sol.dry_bypass || sol.rt60_sec < 0.20 {
        return BarkEchoPlan {
            echo_active: false,
            primary_delay_ms: d1,
            secondary_delay_ms: d2,
            primary_gain: 0.0,
            secondary_gain: 0.0,
            feedback_limit: 0.0,
        };
    }
    let scale = ((sol.rt60_sec - 0.15) / 2.20).clamp(0.10, 1.00);
    BarkEchoPlan {
        echo_active: true,
        primary_delay_ms: d1,
        secondary_delay_ms: d2,
        primary_gain: (0.32 * scale).clamp(0.04, 0.36),
        secondary_gain: (0.16 * scale).clamp(0.02, 0.20),
        feedback_limit: (0.28 * scale).clamp(0.05, 0.34),
    }
}
