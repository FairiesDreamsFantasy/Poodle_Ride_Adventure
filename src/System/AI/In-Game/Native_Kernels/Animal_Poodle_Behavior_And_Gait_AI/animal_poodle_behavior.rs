// SPDX-License-Identifier: GPL-3.0-or-later

#[repr(u8)]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum PoodleId {
    Abigay = 0,
    AnninneAmelia = 1,
    Dymond = 2,
    Abigail = 3,
    ClassicWhiteA = 4,
    ClassicWhiteAA = 5,
    OlgaOlivia = 6,
    Priscilla = 7,
}

#[repr(u8)]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum PoodleLineage {
    Crafted = 0,
    Classic = 1,
    Babylonian = 2,
}

#[repr(u8)]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum NoseStandard {
    WarmDryStdA = 0,
    ColdWetStdC = 1,
}

#[repr(u8)]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum GaitAction {
    Idle = 0,
    NyhabinghiVerySlow = 1,
    NyhabinghiSlow = 2,
    Trot = 3,
    Gallop123 = 4,
    StandingJump = 5,
    RunningJump = 6,
    BabylonianJerky = 7,
}

#[derive(Copy, Clone, Debug)]
pub struct PoodleSpec {
    pub id: PoodleId,
    pub lineage: PoodleLineage,
    pub nose: NoseStandard,
    pub bark_base_gain: f64,
    pub petting_gain: f64,
    pub gallop_period_ms: f64,
    pub echo_early_ms: f64,
    pub echo_late_ms: f64,
    pub tail_angle_deg: f64,
    pub uses_crafted_gallop: bool,
    pub uses_crafted_jump: bool,
    pub defaults_to_bow_bark: bool,
}

#[derive(Copy, Clone, Debug)]
pub struct BehaviorInput {
    pub poodle_id: PoodleId,
    pub speed_fps: f64,
    pub stamina_0_to_1: f64,
    pub jump_requested: bool,
    pub collar_grasped: bool,
    pub being_petted: bool,
    pub base_y_px: f64,
    pub poodle_y_offset: f64,
    pub rider_y_offset: f64,
    pub tick_index: u32,
}

#[derive(Copy, Clone, Debug)]
pub struct BehaviorDecision {
    pub gait: GaitAction,
    pub active_period_ms: f64,
    pub head_y_px: f64,
    pub torso_y_px: f64,
    pub tail_angle_deg: f64,
    pub petting_audio_gain: f64,
    pub chaotic_jitter_px: f64,
    pub allow_crafted_jump_synth: bool,
    pub allow_elegant_gallop_synth: bool,
}

pub const fn is_babylonian(id: PoodleId) -> bool {
    matches!(id, PoodleId::OlgaOlivia | PoodleId::Priscilla)
}

pub const fn lookup_spec(id: PoodleId) -> PoodleSpec {
    match id {
        PoodleId::Abigay => PoodleSpec {
            id, lineage: PoodleLineage::Crafted, nose: NoseStandard::WarmDryStdA,
            bark_base_gain: 0.5125, petting_gain: 1.040, gallop_period_ms: 400.0,
            echo_early_ms: 150.0, echo_late_ms: 300.0, tail_angle_deg: 35.0,
            uses_crafted_gallop: true, uses_crafted_jump: true, defaults_to_bow_bark: true,
        },
        PoodleId::AnninneAmelia => PoodleSpec {
            id, lineage: PoodleLineage::Crafted, nose: NoseStandard::WarmDryStdA,
            bark_base_gain: 0.5000, petting_gain: 1.040, gallop_period_ms: 400.0,
            echo_early_ms: 120.0, echo_late_ms: 250.0, tail_angle_deg: 45.0,
            uses_crafted_gallop: true, uses_crafted_jump: true, defaults_to_bow_bark: true,
        },
        PoodleId::Dymond => PoodleSpec {
            id, lineage: PoodleLineage::Crafted, nose: NoseStandard::WarmDryStdA,
            bark_base_gain: 0.5000, petting_gain: 1.040, gallop_period_ms: 400.0,
            echo_early_ms: 150.0, echo_late_ms: 300.0, tail_angle_deg: 38.0,
            uses_crafted_gallop: true, uses_crafted_jump: true, defaults_to_bow_bark: true,
        },
        PoodleId::Abigail => PoodleSpec {
            id, lineage: PoodleLineage::Crafted, nose: NoseStandard::WarmDryStdA,
            bark_base_gain: 0.5000, petting_gain: 1.050, gallop_period_ms: 300.0,
            echo_early_ms: 150.0, echo_late_ms: 300.0, tail_angle_deg: 36.0,
            uses_crafted_gallop: true, uses_crafted_jump: true, defaults_to_bow_bark: true,
        },
        PoodleId::ClassicWhiteA => PoodleSpec {
            id, lineage: PoodleLineage::Classic, nose: NoseStandard::WarmDryStdA,
            bark_base_gain: 0.5000, petting_gain: 1.000, gallop_period_ms: 400.0,
            echo_early_ms: 150.0, echo_late_ms: 300.0, tail_angle_deg: 30.0,
            uses_crafted_gallop: true, uses_crafted_jump: true, defaults_to_bow_bark: false,
        },
        PoodleId::ClassicWhiteAA => PoodleSpec {
            id, lineage: PoodleLineage::Classic, nose: NoseStandard::WarmDryStdA,
            bark_base_gain: 0.5000, petting_gain: 1.000, gallop_period_ms: 300.0,
            echo_early_ms: 150.0, echo_late_ms: 300.0, tail_angle_deg: 30.0,
            uses_crafted_gallop: true, uses_crafted_jump: true, defaults_to_bow_bark: false,
        },
        PoodleId::OlgaOlivia | PoodleId::Priscilla => PoodleSpec {
            id, lineage: PoodleLineage::Babylonian, nose: NoseStandard::ColdWetStdC,
            bark_base_gain: 0.3500, petting_gain: 0.800, gallop_period_ms: 0.0,
            echo_early_ms: 0.0, echo_late_ms: 0.0, tail_angle_deg: 12.0,
            uses_crafted_gallop: false, uses_crafted_jump: false, defaults_to_bow_bark: false,
        },
    }
}

pub fn head_y_stable(base_y_px: f64, poodle_y_offset: f64, _rider_y_offset: f64) -> f64 {
    let by = if base_y_px.is_finite() { base_y_px } else { 0.0 };
    let py = if poodle_y_offset.is_finite() { poodle_y_offset } else { 0.0 };
    by + py
}

fn babylonian_jitter(tick: u32) -> f64 {
    let mut x = tick.wrapping_mul(2654435761) ^ 0x9E37_79B9;
    x ^= x >> 16;
    ((x & 15) as i32 - 7) as f64 * 0.85
}

pub fn gallop_beat_phase(elapsed_ms: f64, period_ms: f64) -> (f64, u32) {
    if !elapsed_ms.is_finite() || !period_ms.is_finite() || period_ms <= 0.0 {
        return (0.0, 0);
    }
    let cycle = period_ms * 3.0;
    let t = elapsed_ms.rem_euclid(cycle);
    let beat = ((t / period_ms).floor() as u32 + 1).min(3);
    (t / cycle, beat)
}

pub fn decide_behavior(input: &BehaviorInput) -> BehaviorDecision {
    let spec = lookup_spec(input.poodle_id);
    let speed = if input.speed_fps.is_finite() && input.speed_fps > 0.0 { input.speed_fps } else { 0.0 };
    let base_y = if input.base_y_px.is_finite() { input.base_y_px } else { 0.0 };
    let poodle_y = if input.poodle_y_offset.is_finite() { input.poodle_y_offset } else { 0.0 };
    let rider_y = if input.rider_y_offset.is_finite() { input.rider_y_offset } else { 0.0 };
    let pet_gain = if input.being_petted { spec.petting_gain } else { 0.0 };

    if spec.lineage == PoodleLineage::Babylonian {
        let jitter = if speed > 0.1 { babylonian_jitter(input.tick_index) } else { 0.0 };
        return BehaviorDecision {
            gait: if speed > 0.1 { GaitAction::BabylonianJerky } else { GaitAction::Idle },
            active_period_ms: 0.0,
            head_y_px: base_y + poodle_y + jitter,
            torso_y_px: base_y + poodle_y + rider_y * 0.5,
            tail_angle_deg: spec.tail_angle_deg,
            petting_audio_gain: pet_gain,
            chaotic_jitter_px: jitter,
            allow_crafted_jump_synth: false,
            allow_elegant_gallop_synth: false,
        };
    }

    let head_y = head_y_stable(base_y, poodle_y, rider_y);
    let torso_y = base_y + poodle_y + if input.collar_grasped { rider_y * 0.35 } else { rider_y * 0.20 };

    if input.jump_requested && spec.uses_crafted_jump {
        return BehaviorDecision {
            gait: if speed >= 8.0 { GaitAction::RunningJump } else { GaitAction::StandingJump },
            active_period_ms: spec.gallop_period_ms,
            head_y_px: head_y,
            torso_y_px: torso_y,
            tail_angle_deg: spec.tail_angle_deg,
            petting_audio_gain: pet_gain,
            chaotic_jitter_px: 0.0,
            allow_crafted_jump_synth: true,
            allow_elegant_gallop_synth: spec.uses_crafted_gallop,
        };
    }

    let (gait, period) = if speed < 0.25 {
        (GaitAction::Idle, 0.0)
    } else if speed < 2.2 {
        (GaitAction::NyhabinghiVerySlow, 920.0)
    } else if speed < 4.8 {
        (GaitAction::NyhabinghiSlow, 680.0)
    } else if speed < 9.5 || input.stamina_0_to_1 < 0.12 {
        (GaitAction::Trot, 480.0)
    } else {
        (GaitAction::Gallop123, spec.gallop_period_ms)
    };

    BehaviorDecision {
        gait,
        active_period_ms: period,
        head_y_px: head_y,
        torso_y_px: torso_y,
        tail_angle_deg: spec.tail_angle_deg,
        petting_audio_gain: pet_gain,
        chaotic_jitter_px: 0.0,
        allow_crafted_jump_synth: spec.uses_crafted_jump,
        allow_elegant_gallop_synth: spec.uses_crafted_gallop,
    }
}
