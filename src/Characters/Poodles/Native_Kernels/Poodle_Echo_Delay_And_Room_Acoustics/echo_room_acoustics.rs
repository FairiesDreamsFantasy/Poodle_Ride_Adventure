// SPDX-License-Identifier: GPL-3.0-or-later
pub const PRA_PDL_ECHO_ANNINNE_TAP1_MS: f64 = 120.0;
pub const PRA_PDL_ECHO_ANNINNE_TAP2_MS: f64 = 250.0;
pub const PRA_PDL_ECHO_CORE_TAP1_MS: f64 = 150.0;
pub const PRA_PDL_ECHO_CORE_TAP2_MS: f64 = 300.0;
pub const PRA_PDL_ECHO_SPEED_OF_SOUND_MPS: f64 = 343.2;

pub const OCTAVE_FREQS_HZ: [f64; 8] = [125.0, 250.0, 500.0, 1000.0, 2000.0, 4000.0, 8000.0, 16000.0];

#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum EchoPoodleId {
    Abigay = 0,
    AnninneAmelia = 1,
    Dymond = 2,
    Abigail = 3,
    Classic = 4,
    Babylonian = 5,
}

#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum EchoAreaId {
    Foyer = 0,
    Garden = 1,
    Porch = 2,
    TeaRoom = 3,
    DishwasherRoom = 4,
    LobbyElevator = 5,
    RuggedField = 6,
    StorybookHall = 7,
}

#[derive(Copy, Clone, Debug)]
pub struct RoomAcousticSpec {
    pub area: EchoAreaId,
    pub volume_m3: f64,
    pub surface_area_m2: f64,
    pub openness_factor: f64,
    pub echo_enabled: bool,
    pub band_alpha: [f64; 8],
}

pub const ROOM_SPECS: [RoomAcousticSpec; 8] = [
    RoomAcousticSpec { area: EchoAreaId::Foyer, volume_m3: 1480.0, surface_area_m2: 790.0, openness_factor: 0.08, echo_enabled: true, band_alpha: [0.03, 0.03, 0.04, 0.05, 0.06, 0.08, 0.11, 0.15] },
    RoomAcousticSpec { area: EchoAreaId::Garden, volume_m3: 18000.0, surface_area_m2: 4200.0, openness_factor: 0.96, echo_enabled: false, band_alpha: [0.62, 0.68, 0.74, 0.80, 0.86, 0.90, 0.93, 0.95] },
    RoomAcousticSpec { area: EchoAreaId::Porch, volume_m3: 920.0, surface_area_m2: 510.0, openness_factor: 0.54, echo_enabled: true, band_alpha: [0.26, 0.30, 0.34, 0.38, 0.42, 0.46, 0.51, 0.56] },
    RoomAcousticSpec { area: EchoAreaId::TeaRoom, volume_m3: 410.0, surface_area_m2: 340.0, openness_factor: 0.05, echo_enabled: true, band_alpha: [0.14, 0.16, 0.19, 0.22, 0.25, 0.28, 0.32, 0.37] },
    RoomAcousticSpec { area: EchoAreaId::DishwasherRoom, volume_m3: 240.0, surface_area_m2: 232.0, openness_factor: 0.03, echo_enabled: true, band_alpha: [0.04, 0.04, 0.05, 0.06, 0.07, 0.09, 0.12, 0.16] },
    RoomAcousticSpec { area: EchoAreaId::LobbyElevator, volume_m3: 38.0, surface_area_m2: 68.0, openness_factor: 0.02, echo_enabled: true, band_alpha: [0.02, 0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.11] },
    RoomAcousticSpec { area: EchoAreaId::RuggedField, volume_m3: 24000.0, surface_area_m2: 5600.0, openness_factor: 0.98, echo_enabled: false, band_alpha: [0.72, 0.78, 0.84, 0.88, 0.91, 0.94, 0.96, 0.98] },
    RoomAcousticSpec { area: EchoAreaId::StorybookHall, volume_m3: 840.0, surface_area_m2: 560.0, openness_factor: 0.06, echo_enabled: true, band_alpha: [0.16, 0.18, 0.21, 0.24, 0.27, 0.31, 0.35, 0.40] },
];

#[derive(Copy, Clone, Debug)]
pub struct EchoTapProfile {
    pub poodle: EchoPoodleId,
    pub area: EchoAreaId,
    pub active: bool,
    pub tap1_ms: f64,
    pub tap2_ms: f64,
    pub tap1_gain: f64,
    pub tap2_gain: f64,
    pub feedback_gain: f64,
    pub lowpass_cutoff_hz: f64,
    pub rt60_1khz_s: f64,
    pub direct_wet_mix: f64,
}

pub fn air_attenuation_db_per_m(freq_hz: f64, temp_c: f64, rel_humidity: f64) -> f64 {
    let f = freq_hz.max(60.0);
    let tk = (temp_c + 273.15).max(220.0);
    let rh = rel_humidity.clamp(5.0, 100.0);
    let t_rel = tk / 293.15;
    let psat = 10.0_f64.powf(-6.8346 * (273.16 / tk).powf(1.261) + 4.6151);
    let h = rh * psat;
    let fr_o = 24.0 + 40400.0 * h * ((0.02 + h) / (0.391 + h));
    let fr_n = t_rel.powf(-0.5) * (9.0 + 280.0 * h * (-4.17 * (t_rel.powf(-1.0 / 3.0) - 1.0)).exp());
    let f2 = f * f;
    let term_o = 0.01275 * (-2239.1 / tk).exp() / (fr_o + f2 / fr_o);
    let term_n = 0.1068 * (-3352.0 / tk).exp() / (fr_n + f2 / fr_n);
    let alpha_np = f2 * (1.84e-11 * t_rel.sqrt() + t_rel.powf(-2.5) * (term_o + term_n));
    8.685889638 * alpha_np
}

pub fn compute_eyring_rt60(room: &RoomAcousticSpec, band_index: usize) -> f64 {
    if !room.echo_enabled || band_index >= 8 {
        return 0.0;
    }
    let alpha = room.band_alpha[band_index].clamp(0.005, 0.995);
    let air_np_m = air_attenuation_db_per_m(OCTAVE_FREQS_HZ[band_index], 21.0, 48.0) / 4.342944819;
    let denom = room.surface_area_m2 * (-(1.0 - alpha).ln()) + 4.0 * air_np_m * room.volume_m3;
    if denom <= 1e-9 {
        return 0.0;
    }
    (0.161 * room.volume_m3 / denom) * (1.0 - 0.65 * room.openness_factor.clamp(0.0, 1.0))
}

pub fn build_profile(poodle: EchoPoodleId, area: EchoAreaId, distance_m: f64, temp_c: f64) -> EchoTapProfile {
    if poodle == EchoPoodleId::Babylonian {
        return EchoTapProfile {
            poodle,
            area,
            active: false,
            tap1_ms: 0.0,
            tap2_ms: 0.0,
            tap1_gain: 0.0,
            tap2_gain: 0.0,
            feedback_gain: 0.0,
            lowpass_cutoff_hz: 1600.0,
            rt60_1khz_s: 0.0,
            direct_wet_mix: 0.0,
        };
    }
    let room = ROOM_SPECS[area as usize];
    let sound_mps = PRA_PDL_ECHO_SPEED_OF_SOUND_MPS * (((temp_c + 273.15).max(220.0)) / 293.15).sqrt();
    let t_scale = PRA_PDL_ECHO_SPEED_OF_SOUND_MPS / sound_mps;
    let (tap1_ms, tap2_ms) = if poodle == EchoPoodleId::AnninneAmelia {
        (PRA_PDL_ECHO_ANNINNE_TAP1_MS * t_scale, PRA_PDL_ECHO_ANNINNE_TAP2_MS * t_scale)
    } else {
        (PRA_PDL_ECHO_CORE_TAP1_MS * t_scale, PRA_PDL_ECHO_CORE_TAP2_MS * t_scale)
    };
    let rt60 = compute_eyring_rt60(&room, 3);
    if !room.echo_enabled {
        return EchoTapProfile {
            poodle,
            area,
            active: false,
            tap1_ms,
            tap2_ms,
            tap1_gain: 0.0,
            tap2_gain: 0.0,
            feedback_gain: 0.0,
            lowpass_cutoff_hz: 8000.0,
            rt60_1khz_s: 0.0,
            direct_wet_mix: 0.0,
        };
    }
    let dist = distance_m.clamp(0.5, 60.0);
    let scale = 1.0 - 0.55 * room.openness_factor;
    let g1 = (0.34 * (1.0 - room.band_alpha[3]) * scale / (1.0 + 0.04 * dist)).min(0.48);
    let g2 = (0.62 * g1).min(0.32);
    let rt_norm = rt60.clamp(0.15, 2.6);
    EchoTapProfile {
        poodle,
        area,
        active: true,
        tap1_ms,
        tap2_ms,
        tap1_gain: g1,
        tap2_gain: g2,
        feedback_gain: (0.14 + 0.20 * rt_norm * scale).min(0.68),
        lowpass_cutoff_hz: 2800.0 + 3600.0 * (1.0 - room.band_alpha[6]),
        rt60_1khz_s: rt60,
        direct_wet_mix: (0.12 + 0.16 * rt_norm * scale).min(0.42),
    }
}

pub struct EchoDelayState {
    ring_l: Vec<f64>,
    ring_r: Vec<f64>,
    write_pos: usize,
    sample_rate_hz: f64,
    lp_l: f64,
    lp_r: f64,
}

impl EchoDelayState {
    pub fn new(capacity: usize, sample_rate_hz: f64) -> Self {
        let cap = capacity.max(64);
        Self {
            ring_l: vec![0.0; cap],
            ring_r: vec![0.0; cap],
            write_pos: 0,
            sample_rate_hz: sample_rate_hz.max(8000.0),
            lp_l: 0.0,
            lp_r: 0.0,
        }
    }

    pub fn process_block(&mut self, profile: &EchoTapProfile, mono_in: &[f64]) -> Vec<(f64, f64)> {
        let cap = self.ring_l.len();
        let d1 = (profile.tap1_ms * 0.001) * self.sample_rate_hz;
        let d2 = (profile.tap2_ms * 0.001) * self.sample_rate_hz;
        let lp_a = (-2.0 * std::f64::consts::PI * profile.lowpass_cutoff_hz.max(200.0) / self.sample_rate_hz).exp();
        let dry = 1.0 - 0.35 * profile.direct_wet_mix;
        let mut out = Vec::with_capacity(mono_in.len());
        for &x in mono_in {
            if !profile.active {
                out.push((x, x));
                continue;
            }
            let r1 = Self::read_frac(&self.ring_l, self.write_pos, d1);
            let r2 = Self::read_frac(&self.ring_r, self.write_pos, d2);
            self.lp_l = (1.0 - lp_a) * r1 + lp_a * self.lp_l;
            self.lp_r = (1.0 - lp_a) * r2 + lp_a * self.lp_r;
            let cl = self.lp_l * profile.tap1_gain + self.lp_r * 0.28 * profile.tap2_gain;
            let cr = self.lp_r * profile.tap2_gain + self.lp_l * 0.28 * profile.tap1_gain;
            self.ring_l[self.write_pos] = x + profile.feedback_gain * self.lp_r;
            self.ring_r[self.write_pos] = x + profile.feedback_gain * self.lp_l;
            self.write_pos = (self.write_pos + 1) % cap;
            out.push((dry * x + profile.direct_wet_mix * cl, dry * x + profile.direct_wet_mix * cr));
        }
        out
    }

    fn read_frac(ring: &[f64], wpos: usize, delay: f64) -> f64 {
        let cap = ring.len();
        let clamped = delay.clamp(1.0, (cap - 2) as f64);
        let mut pos = wpos as f64 - clamped;
        while pos < 0.0 {
            pos += cap as f64;
        }
        let i0 = (pos as usize) % cap;
        let i1 = (i0 + 1) % cap;
        let frac = pos - pos.floor();
        ring[i0] * (1.0 - frac) + ring[i1] * frac
    }
}
