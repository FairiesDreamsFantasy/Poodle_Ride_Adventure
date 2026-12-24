// SPDX-License-Identifier: GPL-3.0-or-later
//! audio_scene_sync_clock.rs — Rust footstep lookahead clock & token-guarded landing audio

pub const ABIGAY_ELEGANT_BARK_YIP_GAIN: f64 = 0.5125;
pub const PETTING_GAIN_STD_A: f64 = 1.040;
pub const PETTING_GAIN_ABIGAIL: f64 = 1.050;

#[derive(Debug, Clone, Copy)]
pub struct ScheduledAudioTrigger {
    pub beat_index: u32,
    pub surface_id: u32,
    pub token: u64,
    pub audio_time_sec: f64,
    pub gain: f64,
    pub pitch_ratio: f64,
    pub forelimb_share: f64,
    pub hindlimb_share: f64,
}

pub struct FootstepClock {
    pub poodle_id: u32,
    pub token: u64,
    pub paused: bool,
    phase_ms: f64,
    beat_index: u32,
}

impl FootstepClock {
    pub fn new(poodle_id: u32) -> Option<Self> {
        if poodle_id == 90 || poodle_id == 91 {
            return None;
        }
        Some(Self { poodle_id, token: 1, paused: false, phase_ms: 0.0, beat_index: 0 })
    }

    pub fn set_paused(&mut self, paused: bool) {
        self.paused = paused;
        if paused { self.token += 1; }
    }

    pub fn build_landing(&self, expected_token: u64, surface_id: u32, impact_vz: f64, now_sec: f64) -> Option<ScheduledAudioTrigger> {
        if self.paused || self.token != expected_token { return None; }
        let speed = impact_vz.abs();
        let gain = (speed / 18.0).clamp(0.22, 1.0);
        let pitch = 0.92 + 0.16 * (speed / 22.0).min(1.0);
        Some(ScheduledAudioTrigger {
            beat_index: 0, surface_id, token: expected_token, audio_time_sec: now_sec + 0.002,
            gain, pitch_ratio: pitch, forelimb_share: 0.62, hindlimb_share: 0.38,
        })
    }
}

pub fn petting_gain_for_poodle(id: u32) -> f64 {
    match id {
        4 => PETTING_GAIN_ABIGAIL,
        1 | 2 | 3 | 5 => PETTING_GAIN_STD_A,
        _ => 0.0,
    }
}
