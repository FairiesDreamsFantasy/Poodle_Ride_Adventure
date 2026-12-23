// SPDX-License-Identifier: GPL-3.0-or-later
use std::f64::consts::PI;

pub const ABIGAY_MAIN_YIP_GAIN: f64 = 0.5125;

#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum VoiceProfileId {
    Abigay = 0,
    AnninneAmelia = 1,
    Dymond = 2,
    Abigail = 3,
    ClassicA = 4,
    ClassicAA = 5,
    Babylonian = 6,
}

#[derive(Copy, Clone, Debug)]
pub struct FormantBand {
    pub center_hz: f64,
    pub bandwidth_hz: f64,
    pub amplitude: f64,
}

#[derive(Copy, Clone, Debug, Default)]
pub struct BiquadState {
    b0: f64,
    b1: f64,
    b2: f64,
    a1: f64,
    a2: f64,
    z1: f64,
    z2: f64,
}

impl BiquadState {
    pub fn bandpass(fs: f64, fc: f64, bw: f64) -> Self {
        let sr = fs.max(8000.0);
        let center = fc.clamp(60.0, 0.45 * sr);
        let width = bw.max(15.0);
        let w0 = 2.0 * PI * center / sr;
        let q = (center / width).max(0.25);
        let alpha = w0.sin() / (2.0 * q);
        let a0 = 1.0 + alpha;
        Self {
            b0: alpha / a0,
            b1: 0.0,
            b2: -alpha / a0,
            a1: (-2.0 * w0.cos()) / a0,
            a2: (1.0 - alpha) / a0,
            z1: 0.0,
            z2: 0.0,
        }
    }

    pub fn step(&mut self, x: f64) -> f64 {
        let y = self.b0 * x + self.z1;
        self.z1 = self.b1 * x - self.a1 * y + self.z2;
        self.z2 = self.b2 * x - self.a2 * y;
        y
    }
}

#[derive(Copy, Clone, Debug)]
pub struct VoicePreset {
    pub id: VoiceProfileId,
    pub f0_hz: f64,
    pub output_gain: f64,
    pub open_quotient: f64,
    pub bands: [FormantBand; 4],
    pub crafted_allowed: bool,
}

pub fn get_preset(id: VoiceProfileId) -> VoicePreset {
    match id {
        VoiceProfileId::Babylonian => VoicePreset {
            id, f0_hz: 0.0, output_gain: 0.0, open_quotient: 0.0,
            bands: [FormantBand { center_hz: 0.0, bandwidth_hz: 0.0, amplitude: 0.0 }; 4],
            crafted_allowed: false,
        },
        VoiceProfileId::Abigay => VoicePreset {
            id, f0_hz: 360.0, output_gain: ABIGAY_MAIN_YIP_GAIN, open_quotient: 0.56,
            bands: [
                FormantBand { center_hz: 680.0, bandwidth_hz: 95.0, amplitude: 0.88 },
                FormantBand { center_hz: 1420.0, bandwidth_hz: 130.0, amplitude: 0.64 },
                FormantBand { center_hz: 2680.0, bandwidth_hz: 185.0, amplitude: 0.36 },
                FormantBand { center_hz: 3750.0, bandwidth_hz: 240.0, amplitude: 0.18 },
            ],
            crafted_allowed: true,
        },
        VoiceProfileId::AnninneAmelia => VoicePreset {
            id, f0_hz: 374.0, output_gain: 0.500, open_quotient: 0.54,
            bands: [
                FormantBand { center_hz: 705.0, bandwidth_hz: 92.0, amplitude: 0.86 },
                FormantBand { center_hz: 1480.0, bandwidth_hz: 128.0, amplitude: 0.66 },
                FormantBand { center_hz: 2790.0, bandwidth_hz: 180.0, amplitude: 0.38 },
                FormantBand { center_hz: 3890.0, bandwidth_hz: 235.0, amplitude: 0.20 },
            ],
            crafted_allowed: true,
        },
        VoiceProfileId::Dymond => VoicePreset {
            id, f0_hz: 330.0, output_gain: 0.500, open_quotient: 0.62,
            bands: [
                FormantBand { center_hz: 590.0, bandwidth_hz: 105.0, amplitude: 0.92 },
                FormantBand { center_hz: 1310.0, bandwidth_hz: 140.0, amplitude: 0.62 },
                FormantBand { center_hz: 2520.0, bandwidth_hz: 195.0, amplitude: 0.34 },
                FormantBand { center_hz: 3520.0, bandwidth_hz: 250.0, amplitude: 0.16 },
            ],
            crafted_allowed: true,
        },
        VoiceProfileId::Abigail => VoicePreset {
            id, f0_hz: 385.0, output_gain: 0.500, open_quotient: 0.52,
            bands: [
                FormantBand { center_hz: 725.0, bandwidth_hz: 88.0, amplitude: 0.84 },
                FormantBand { center_hz: 1560.0, bandwidth_hz: 122.0, amplitude: 0.68 },
                FormantBand { center_hz: 2880.0, bandwidth_hz: 175.0, amplitude: 0.40 },
                FormantBand { center_hz: 4020.0, bandwidth_hz: 225.0, amplitude: 0.22 },
            ],
            crafted_allowed: true,
        },
        VoiceProfileId::ClassicAA => VoicePreset {
            id, f0_hz: 320.0, output_gain: 0.480, open_quotient: 0.64,
            bands: [
                FormantBand { center_hz: 560.0, bandwidth_hz: 110.0, amplitude: 0.90 },
                FormantBand { center_hz: 1240.0, bandwidth_hz: 150.0, amplitude: 0.58 },
                FormantBand { center_hz: 2400.0, bandwidth_hz: 210.0, amplitude: 0.30 },
                FormantBand { center_hz: 3380.0, bandwidth_hz: 260.0, amplitude: 0.14 },
            ],
            crafted_allowed: true,
        },
        VoiceProfileId::ClassicA => VoicePreset {
            id, f0_hz: 345.0, output_gain: 0.485, open_quotient: 0.60,
            bands: [
                FormantBand { center_hz: 620.0, bandwidth_hz: 102.0, amplitude: 0.89 },
                FormantBand { center_hz: 1360.0, bandwidth_hz: 142.0, amplitude: 0.60 },
                FormantBand { center_hz: 2580.0, bandwidth_hz: 200.0, amplitude: 0.32 },
                FormantBand { center_hz: 3600.0, bandwidth_hz: 250.0, amplitude: 0.15 },
            ],
            crafted_allowed: true,
        },
    }
}

pub fn glottal_excitation(phase_01: f64, open_quotient: f64) -> f64 {
    let t = phase_01 - phase_01.floor();
    let oq = open_quotient.clamp(0.25, 0.88);
    if t >= oq { return 0.0; }
    let u = t / oq;
    (3.0 * u * u - 4.0 * u * u * u) * (1.0 - u)
}
