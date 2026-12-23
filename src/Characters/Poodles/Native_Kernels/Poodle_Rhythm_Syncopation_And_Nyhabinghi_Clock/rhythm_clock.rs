// SPDX-License-Identifier: GPL-3.0-or-later
pub const GALLOP_A_MS: f64 = 400.0;
pub const GALLOP_AA_MS: f64 = 300.0;
pub const NYHABINGHI_SLOW_MS: f64 = 820.0;
pub const NYHABINGHI_VSLOW_MS: f64 = 1180.0;

#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum GaitCadence {
    Stopped = 0,
    NyhabinghiVSlow = 1,
    NyhabinghiSlow = 2,
    GallopA400ms = 3,
    GallopAA300ms = 4,
}

#[derive(Copy, Clone, Debug)]
pub struct RhythmTick {
    pub pulse_fired: bool,
    pub beat_ordinal: u32,
    pub unit_index_16: u32,
    pub accent_gain: f64,
    pub period_ms: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct RhythmClock {
    pub phase_01: f64,
    pub unit_index_16: u32,
    pub cycle_count: u64,
    pub cadence: GaitCadence,
    pub is_crafted_poodle: bool,
}

impl RhythmClock {
    pub fn new(cadence: GaitCadence, is_crafted_poodle: bool) -> Self {
        Self { phase_01: 0.0, unit_index_16: 0, cycle_count: 0, cadence, is_crafted_poodle }
    }

    pub fn period_ms(cadence: GaitCadence) -> f64 {
        match cadence {
            GaitCadence::NyhabinghiVSlow => NYHABINGHI_VSLOW_MS,
            GaitCadence::NyhabinghiSlow => NYHABINGHI_SLOW_MS,
            GaitCadence::GallopA400ms => GALLOP_A_MS,
            GaitCadence::GallopAA300ms => GALLOP_AA_MS,
            GaitCadence::Stopped => 0.0,
        }
    }

    pub fn advance(&mut self, dt_ms: f64) -> RhythmTick {
        if !self.is_crafted_poodle || dt_ms <= 0.0 {
            return RhythmTick { pulse_fired: false, beat_ordinal: 0, unit_index_16: 0, accent_gain: 0.0, period_ms: 0.0 };
        }
        let period = Self::period_ms(self.cadence);
        if period <= 0.0 {
            return RhythmTick { pulse_fired: false, beat_ordinal: 0, unit_index_16: 0, accent_gain: 0.0, period_ms: 0.0 };
        }
        let prev_unit = ((self.phase_01 * 16.0).floor() as u32) & 15;
        let mut next = self.phase_01 + (dt_ms.min(period * 0.45) / period);
        if next >= 1.0 {
            self.cycle_count += 1;
            next -= next.floor();
        }
        self.phase_01 = next;
        let next_unit = ((next * 16.0).floor() as u32) & 15;
        self.unit_index_16 = next_unit;
        if next_unit != prev_unit {
            let (pulse_fired, beat_ordinal, accent_gain) = match self.cadence {
                GaitCadence::GallopA400ms | GaitCadence::GallopAA300ms => match next_unit {
                    0 => (true, 1, 1.00),
                    4 => (true, 2, 0.84),
                    9 => (true, 3, 0.92),
                    _ => (false, 0, 0.0),
                },
                _ => match next_unit {
                    0 => (true, 1, 1.00),
                    3 => (true, 2, 0.72),
                    8 | 12 => (true, 3, 0.80),
                    _ => (false, 0, 0.0),
                },
            };
            return RhythmTick { pulse_fired, beat_ordinal, unit_index_16: next_unit, accent_gain, period_ms: period };
        }
        RhythmTick { pulse_fired: false, beat_ordinal: 0, unit_index_16: next_unit, accent_gain: 0.0, period_ms: period }
    }
}
