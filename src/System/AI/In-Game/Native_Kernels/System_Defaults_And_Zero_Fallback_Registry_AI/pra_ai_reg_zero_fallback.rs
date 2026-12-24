// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — System Defaults & Zero-Fallback Registry AI (Rust)

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u8)]
pub enum CharacterId {
    None = 0,
    Abigay = 1,
    AnninneAmelia = 2,
    Dymond = 3,
    Abigail = 4,
    ClassicWhiteA = 5,
    ClassicWhiteAA = 6,
    OlgaOlivia = 7,
    Priscilla = 8,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u8)]
pub enum Lineage {
    CraftedPrimary = 1,
    CraftedAlly = 2,
    ClassicWhite = 3,
    Babylonian = 4,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u8)]
pub enum BarkPreference {
    DefaultBow = 0,
    Classic = 1,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u8)]
pub enum BarkRoute {
    Invalid = 0,
    Bow = 1,
    ClassicA = 2,
    ClassicAA = 3,
    Babylonian = 4,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u8)]
pub enum NoseStandard {
    WarmDry = 1,
    ColdWet = 2,
    None = 3,
}

#[derive(Debug, Clone, Copy)]
pub struct CharacterProfile {
    pub char_id: CharacterId,
    pub lineage: Lineage,
    pub nose_standard: NoseStandard,
    pub main_yip_gain: f64,
    pub petting_gain: f64,
    pub gallop_step_ms: f64,
    pub echo_delay_1_ms: f64,
    pub echo_delay_2_ms: f64,
    pub bow_pitch_scale: f64,
    pub tail_angle_deg: f64,
    pub head_locked_to_poodle: bool,
    pub uses_crafted_jump: bool,
    pub uses_elegant_gallop: bool,
    pub uses_16_unit_step: bool,
    pub is_babylonian: bool,
    pub allows_bow_bark: bool,
    pub classic_bark_route: BarkRoute,
}

#[derive(Debug, Clone, Copy)]
pub struct BarkResolution {
    pub ok: bool,
    pub route: BarkRoute,
    pub pitch_scale: f64,
    pub echo_delay_1_ms: f64,
    pub echo_delay_2_ms: f64,
    pub babylonian_isolated: bool,
}

#[derive(Debug, Clone, Copy)]
pub struct RegistryAuditReport {
    pub all_invariants_valid: bool,
    pub crafted_count: i32,
    pub classic_count: i32,
    pub babylonian_count: i32,
    pub scientific_checksum: u64,
}

fn fnv_mix(h: u64, v: u64) -> u64 {
    (h ^ v).wrapping_mul(1099511628211u64)
}

pub fn lookup_profile(id: CharacterId) -> Option<CharacterProfile> {
    match id {
        CharacterId::Abigay => Some(CharacterProfile {
            char_id: id,
            lineage: Lineage::CraftedPrimary,
            nose_standard: NoseStandard::WarmDry,
            main_yip_gain: 0.5125,
            petting_gain: 1.040,
            gallop_step_ms: 400.0,
            echo_delay_1_ms: 150.0,
            echo_delay_2_ms: 300.0,
            bow_pitch_scale: 1.000,
            tail_angle_deg: 38.0,
            head_locked_to_poodle: true,
            uses_crafted_jump: true,
            uses_elegant_gallop: true,
            uses_16_unit_step: true,
            is_babylonian: false,
            allows_bow_bark: true,
            classic_bark_route: BarkRoute::ClassicA,
        }),
        CharacterId::AnninneAmelia => Some(CharacterProfile {
            char_id: id,
            lineage: Lineage::CraftedPrimary,
            nose_standard: NoseStandard::WarmDry,
            main_yip_gain: 0.5000,
            petting_gain: 1.040,
            gallop_step_ms: 400.0,
            echo_delay_1_ms: 120.0,
            echo_delay_2_ms: 250.0,
            bow_pitch_scale: 1.065,
            tail_angle_deg: 45.0,
            head_locked_to_poodle: true,
            uses_crafted_jump: true,
            uses_elegant_gallop: true,
            uses_16_unit_step: true,
            is_babylonian: false,
            allows_bow_bark: true,
            classic_bark_route: BarkRoute::ClassicA,
        }),
        CharacterId::Dymond => Some(CharacterProfile {
            char_id: id,
            lineage: Lineage::CraftedPrimary,
            nose_standard: NoseStandard::WarmDry,
            main_yip_gain: 0.5000,
            petting_gain: 1.040,
            gallop_step_ms: 400.0,
            echo_delay_1_ms: 150.0,
            echo_delay_2_ms: 300.0,
            bow_pitch_scale: 0.940,
            tail_angle_deg: 40.0,
            head_locked_to_poodle: true,
            uses_crafted_jump: true,
            uses_elegant_gallop: true,
            uses_16_unit_step: true,
            is_babylonian: false,
            allows_bow_bark: true,
            classic_bark_route: BarkRoute::ClassicAA,
        }),
        CharacterId::Abigail => Some(CharacterProfile {
            char_id: id,
            lineage: Lineage::CraftedAlly,
            nose_standard: NoseStandard::WarmDry,
            main_yip_gain: 0.5000,
            petting_gain: 1.050,
            gallop_step_ms: 300.0,
            echo_delay_1_ms: 150.0,
            echo_delay_2_ms: 300.0,
            bow_pitch_scale: 1.115,
            tail_angle_deg: 42.0,
            head_locked_to_poodle: true,
            uses_crafted_jump: true,
            uses_elegant_gallop: true,
            uses_16_unit_step: true,
            is_babylonian: false,
            allows_bow_bark: true,
            classic_bark_route: BarkRoute::ClassicA,
        }),
        CharacterId::ClassicWhiteA => Some(CharacterProfile {
            char_id: id,
            lineage: Lineage::ClassicWhite,
            nose_standard: NoseStandard::WarmDry,
            main_yip_gain: 0.5000,
            petting_gain: 1.000,
            gallop_step_ms: 400.0,
            echo_delay_1_ms: 150.0,
            echo_delay_2_ms: 300.0,
            bow_pitch_scale: 1.000,
            tail_angle_deg: 35.0,
            head_locked_to_poodle: true,
            uses_crafted_jump: true,
            uses_elegant_gallop: true,
            uses_16_unit_step: true,
            is_babylonian: false,
            allows_bow_bark: false,
            classic_bark_route: BarkRoute::ClassicA,
        }),
        CharacterId::ClassicWhiteAA => Some(CharacterProfile {
            char_id: id,
            lineage: Lineage::ClassicWhite,
            nose_standard: NoseStandard::WarmDry,
            main_yip_gain: 0.5000,
            petting_gain: 1.000,
            gallop_step_ms: 300.0,
            echo_delay_1_ms: 150.0,
            echo_delay_2_ms: 300.0,
            bow_pitch_scale: 1.000,
            tail_angle_deg: 35.0,
            head_locked_to_poodle: true,
            uses_crafted_jump: true,
            uses_elegant_gallop: true,
            uses_16_unit_step: true,
            is_babylonian: false,
            allows_bow_bark: false,
            classic_bark_route: BarkRoute::ClassicAA,
        }),
        CharacterId::OlgaOlivia => Some(CharacterProfile {
            char_id: id,
            lineage: Lineage::Babylonian,
            nose_standard: NoseStandard::ColdWet,
            main_yip_gain: 0.0,
            petting_gain: 0.720,
            gallop_step_ms: 0.0,
            echo_delay_1_ms: 0.0,
            echo_delay_2_ms: 0.0,
            bow_pitch_scale: 0.0,
            tail_angle_deg: 0.0,
            head_locked_to_poodle: false,
            uses_crafted_jump: false,
            uses_elegant_gallop: false,
            uses_16_unit_step: false,
            is_babylonian: true,
            allows_bow_bark: false,
            classic_bark_route: BarkRoute::Babylonian,
        }),
        CharacterId::Priscilla => Some(CharacterProfile {
            char_id: id,
            lineage: Lineage::Babylonian,
            nose_standard: NoseStandard::None,
            main_yip_gain: 0.0,
            petting_gain: 0.650,
            gallop_step_ms: 0.0,
            echo_delay_1_ms: 0.0,
            echo_delay_2_ms: 0.0,
            bow_pitch_scale: 0.0,
            tail_angle_deg: 0.0,
            head_locked_to_poodle: false,
            uses_crafted_jump: false,
            uses_elegant_gallop: false,
            uses_16_unit_step: false,
            is_babylonian: true,
            allows_bow_bark: false,
            classic_bark_route: BarkRoute::Babylonian,
        }),
        CharacterId::None => None,
    }
}

pub fn resolve_bark(id: CharacterId, pref: BarkPreference) -> BarkResolution {
    let Some(p) = lookup_profile(id) else {
        return BarkResolution {
            ok: false,
            route: BarkRoute::Invalid,
            pitch_scale: 0.0,
            echo_delay_1_ms: 0.0,
            echo_delay_2_ms: 0.0,
            babylonian_isolated: false,
        };
    };
    if p.is_babylonian {
        return BarkResolution {
            ok: true,
            route: BarkRoute::Babylonian,
            pitch_scale: 0.0,
            echo_delay_1_ms: 0.0,
            echo_delay_2_ms: 0.0,
            babylonian_isolated: true,
        };
    }
    if p.lineage == Lineage::ClassicWhite {
        return BarkResolution {
            ok: true,
            route: p.classic_bark_route,
            pitch_scale: p.bow_pitch_scale,
            echo_delay_1_ms: p.echo_delay_1_ms,
            echo_delay_2_ms: p.echo_delay_2_ms,
            babylonian_isolated: false,
        };
    }
    let route = if pref == BarkPreference::Classic {
        p.classic_bark_route
    } else {
        BarkRoute::Bow
    };
    BarkResolution {
        ok: true,
        route,
        pitch_scale: p.bow_pitch_scale,
        echo_delay_1_ms: p.echo_delay_1_ms,
        echo_delay_2_ms: p.echo_delay_2_ms,
        babylonian_isolated: false,
    }
}

pub fn profile_checksum(p: &CharacterProfile) -> u64 {
    let mut h = 14695981039346656037u64;
    h = fnv_mix(h, p.char_id as u64);
    h = fnv_mix(h, p.lineage as u64);
    h = fnv_mix(h, p.nose_standard as u64);
    h = fnv_mix(h, p.main_yip_gain.to_bits());
    h = fnv_mix(h, p.petting_gain.to_bits());
    h = fnv_mix(h, p.gallop_step_ms.to_bits());
    h = fnv_mix(h, p.echo_delay_1_ms.to_bits());
    h = fnv_mix(h, p.echo_delay_2_ms.to_bits());
    h = fnv_mix(h, p.bow_pitch_scale.to_bits());
    h = fnv_mix(h, p.tail_angle_deg.to_bits());
    h = fnv_mix(h, u64::from(p.uses_crafted_jump));
    h = fnv_mix(h, u64::from(p.is_babylonian));
    h
}

pub fn audit_all_characters() -> RegistryAuditReport {
    let roster = [
        CharacterId::Abigay,
        CharacterId::AnninneAmelia,
        CharacterId::Dymond,
        CharacterId::Abigail,
        CharacterId::ClassicWhiteA,
        CharacterId::ClassicWhiteAA,
        CharacterId::OlgaOlivia,
        CharacterId::Priscilla,
    ];
    let mut valid = true;
    let mut crafted = 0;
    let mut classic = 0;
    let mut babylonian = 0;
    let mut h = 14695981039346656037u64;

    for id in roster {
        let Some(p) = lookup_profile(id) else {
            valid = false;
            continue;
        };
        h = fnv_mix(h, profile_checksum(&p));
        match p.lineage {
            Lineage::CraftedPrimary | Lineage::CraftedAlly => {
                crafted += 1;
                if p.nose_standard != NoseStandard::WarmDry
                    || !p.head_locked_to_poodle
                    || !p.allows_bow_bark
                {
                    valid = false;
                }
            }
            Lineage::ClassicWhite => {
                classic += 1;
                let br = resolve_bark(id, BarkPreference::DefaultBow);
                if p.allows_bow_bark || br.route == BarkRoute::Bow {
                    valid = false;
                }
            }
            Lineage::Babylonian => {
                babylonian += 1;
                if p.uses_crafted_jump
                    || p.uses_elegant_gallop
                    || p.uses_16_unit_step
                    || p.allows_bow_bark
                {
                    valid = false;
                }
            }
        }
    }
    if lookup_profile(CharacterId::None).is_some() {
        valid = false;
    }
    RegistryAuditReport {
        all_invariants_valid: valid,
        crafted_count: crafted,
        classic_count: classic,
        babylonian_count: babylonian,
        scientific_checksum: h,
    }
}
