// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Audio Mixing Headroom & Dynamics AI (Rust)

pub const BUS_COUNT: usize = 5;
pub const CEILING_DBFS: f64 = -1.0;
pub const ABIGAY_YIP_GAIN: f64 = 0.5125;
pub const PETTING_GAIN_PRIMARY: f64 = 1.040;
pub const PETTING_GAIN_ABIGAIL: f64 = 1.050;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(usize)]
pub enum BusId {
    TtsSpeech = 0,
    CraftedVocal = 1,
    FoleyLanding = 2,
    AmbientReverb = 3,
    BabylonianRaw = 4,
}

#[derive(Debug, Clone, Copy)]
pub struct MixFrameReport {
    pub bus_input_rms: [f64; BUS_COUNT],
    pub bus_gain_out: [f64; BUS_COUNT],
    pub crafted_reverb_send: f64,
    pub babylonian_reverb_send: f64,
    pub summed_peak_linear: f64,
    pub limiter_gain_reduction_db: f64,
    pub momentary_lufs: f64,
    pub crest_factor_db: f64,
    pub babylonian_isolated: bool,
}

pub struct HeadroomDynamicsEngine {
    threshold_db: f64,
    ceiling_db: f64,
    ratio: f64,
    knee_width_db: f64,
    attack_ms: f64,
    release_ms: f64,
    sample_rate_hz: f64,
    env_linear: f64,
}

impl HeadroomDynamicsEngine {
    pub fn new(
        threshold_db: f64,
        ceiling_db: f64,
        ratio: f64,
        knee_width_db: f64,
        attack_ms: f64,
        release_ms: f64,
        sample_rate_hz: f64,
    ) -> Self {
        Self {
            threshold_db,
            ceiling_db,
            ratio: ratio.max(1.0),
            knee_width_db: knee_width_db.max(0.0),
            attack_ms: attack_ms.max(0.05),
            release_ms: release_ms.max(1.0),
            sample_rate_hz: if sample_rate_hz < 8000.0 { 48000.0 } else { sample_rate_hz },
            env_linear: 0.0,
        }
    }

    pub fn linear_to_db(linear: f64) -> f64 {
        let mag = linear.abs();
        if mag < 1e-12 { -240.0 } else { 20.0 * mag.log10() }
    }

    pub fn db_to_linear(db: f64) -> f64 {
        if db <= -240.0 { 0.0 } else { 10.0f64.powf(db / 20.0) }
    }

    pub fn soft_knee_gain_db(input_db: f64, threshold_db: f64, ratio: f64, knee_width_db: f64) -> f64 {
        let safe_ratio = ratio.max(1.0);
        let safe_knee = knee_width_db.max(0.0);
        let overshoot = input_db - threshold_db;
        let half_knee = 0.5 * safe_knee;
        if 2.0 * overshoot <= -safe_knee {
            return 0.0;
        }
        if 2.0 * overshoot.abs() < safe_knee && safe_knee > 1e-9 {
            let term = overshoot + half_knee;
            return ((1.0 / safe_ratio) - 1.0) * (term * term) / (2.0 * safe_knee);
        }
        (threshold_db + overshoot / safe_ratio) - input_db
    }

    pub fn process_sample(&mut self, sample: f64) -> f64 {
        let abs_in = sample.abs();
        let a_coeff = (-1000.0 / (self.attack_ms * self.sample_rate_hz)).exp();
        let r_coeff = (-1000.0 / (self.release_ms * self.sample_rate_hz)).exp();
        self.env_linear = if abs_in > self.env_linear {
            a_coeff * self.env_linear + (1.0 - a_coeff) * abs_in
        } else {
            r_coeff * self.env_linear + (1.0 - r_coeff) * abs_in
        };
        let gr_db = Self::soft_knee_gain_db(
            Self::linear_to_db(self.env_linear),
            self.threshold_db,
            self.ratio,
            self.knee_width_db,
        );
        let ceil_lin = Self::db_to_linear(self.ceiling_db);
        (sample * Self::db_to_linear(gr_db)).clamp(-ceil_lin, ceil_lin)
    }

    pub fn momentary_lufs(samples: &[f64]) -> f64 {
        if samples.is_empty() {
            return -70.0;
        }
        let mean_sq = samples.iter().map(|s| s * s).sum::<f64>() / (samples.len() as f64);
        if mean_sq <= 1e-12 {
            return -70.0;
        }
        (-0.691 + 10.0 * mean_sq.log10()).clamp(-70.0, 0.0)
    }

    pub fn crest_factor_db(samples: &[f64]) -> f64 {
        if samples.is_empty() {
            return 0.0;
        }
        let mut peak = 0.0f64;
        let mut sum_sq = 0.0f64;
        for &s in samples {
            let a = s.abs();
            peak = peak.max(a);
            sum_sq += a * a;
        }
        let rms = (sum_sq / (samples.len() as f64)).sqrt();
        if rms <= 1e-12 || peak <= 1e-12 { 0.0 } else { 20.0 * (peak / rms).log10() }
    }

    pub fn bus_duck_gain(bus: BusId, tts_activity: f64, vocal_activity: f64, foley_activity: f64) -> f64 {
        let tts = tts_activity.clamp(0.0, 1.0);
        let voc = vocal_activity.clamp(0.0, 1.0);
        let fol = foley_activity.clamp(0.0, 1.0);
        match bus {
            BusId::TtsSpeech => 1.0,
            BusId::CraftedVocal => Self::db_to_linear(-3.0 * tts),
            BusId::FoleyLanding => Self::db_to_linear(-7.0 * tts - 2.5 * voc),
            BusId::AmbientReverb => Self::db_to_linear(-10.0 * tts - 4.0 * voc - 1.5 * fol),
            BusId::BabylonianRaw => Self::db_to_linear(-12.0 * tts - 3.0 * voc),
        }
    }

    pub fn evaluate_mix_frame(
        &mut self,
        bus_rms: [f64; BUS_COUNT],
        active_char_is_babylonian: bool,
        requested_reverb_send: f64,
    ) -> MixFrameReport {
        let tts_act = (bus_rms[0] * 2.5).clamp(0.0, 1.0);
        let voc_act = (bus_rms[1] * 2.0).clamp(0.0, 1.0);
        let fol_act = (bus_rms[2] * 2.0).clamp(0.0, 1.0);

        let mut inputs = [0.0; BUS_COUNT];
        let mut gains = [0.0; BUS_COUNT];
        let buses = [
            BusId::TtsSpeech, BusId::CraftedVocal, BusId::FoleyLanding,
            BusId::AmbientReverb, BusId::BabylonianRaw,
        ];
        let mut energy_sum = 0.0;
        let mut peak_sum = 0.0;

        for (i, &bus) in buses.iter().enumerate() {
            let rms = bus_rms[i].max(0.0);
            inputs[i] = rms;
            let mut g = Self::bus_duck_gain(bus, tts_act, voc_act, fol_act);
            if bus == BusId::BabylonianRaw && !active_char_is_babylonian { g = 0.0; }
            if bus == BusId::CraftedVocal && active_char_is_babylonian { g = 0.0; }
            gains[i] = g;
            let scaled = rms * g;
            energy_sum += scaled * scaled;
            peak_sum += scaled * 1.4142135623730951;
        }
        let crafted_send = if active_char_is_babylonian { 0.0 } else { requested_reverb_send.clamp(0.0, 1.0) };
        let rms_total = energy_sum.sqrt();
        let lufs = if energy_sum > 1e-12 { (-0.691 + 10.0 * energy_sum.log10()).clamp(-70.0, 0.0) } else { -70.0 };
        let crest = if rms_total > 1e-12 && peak_sum > 1e-12 { 20.0 * (peak_sum / rms_total).log10() } else { 0.0 };
        let gr_db = Self::soft_knee_gain_db(Self::linear_to_db(peak_sum), self.threshold_db, self.ratio, self.knee_width_db);
        let limited_peak = self.process_sample(peak_sum);

        MixFrameReport {
            bus_input_rms: inputs,
            bus_gain_out: gains,
            crafted_reverb_send: crafted_send,
            babylonian_reverb_send: 0.0,
            summed_peak_linear: limited_peak,
            limiter_gain_reduction_db: gr_db,
            momentary_lufs: lufs,
            crest_factor_db: crest,
            babylonian_isolated: true,
        }
    }
}
