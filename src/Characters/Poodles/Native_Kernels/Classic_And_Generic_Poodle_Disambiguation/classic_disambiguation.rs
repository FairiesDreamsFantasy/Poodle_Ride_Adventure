// SPDX-License-Identifier: GPL-3.0-or-later

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PoodleToken {
    Unresolved = 0,
    AbigayRoseKone = 1,
    AnninneAmelia = 2,
    DymondDaisy = 3,
    AbigailMarigold = 4,
    ClassicWhiteA = 5,
    ClassicWhiteAA = 6,
    GenericSmall = 7,
    GenericYellow = 8,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BarkRule {
    None,
    BowToggleable,
    ClassicALocked,
    ClassicAALocked,
    GenericSynth,
}

#[derive(Debug, Clone, Copy)]
pub struct IdentityProfile {
    pub token: PoodleToken,
    pub bark_rule: BarkRule,
    pub gallop_period_ms: f64,
    pub petting_gain: f64,
    pub allow_bow_synthesis: bool,
}

pub fn disambiguate_slug(slug: &str) -> PoodleToken {
    let norm = slug.trim().to_ascii_lowercase().replace([' ', '-'], "_");
    match norm.as_str() {
        "abigay_rose_kone" | "abigay" => PoodleToken::AbigayRoseKone,
        "anninne_amelia_rose_julisus" | "anninne_amelia" => PoodleToken::AnninneAmelia,
        "dymond_daisy_qin_reynolds" | "dymond" => PoodleToken::DymondDaisy,
        "abigail_marigold_kenyatta" | "abigail" => PoodleToken::AbigailMarigold,
        "classic_white_a" | "classic_white_poodle" => PoodleToken::ClassicWhiteA,
        "classic_white_aa" => PoodleToken::ClassicWhiteAA,
        "generic_small" | "small_poodle" => PoodleToken::GenericSmall,
        "generic_yellow" | "yellow_poodle" => PoodleToken::GenericYellow,
        _ => PoodleToken::Unresolved,
    }
}

pub fn resolve_profile(token: PoodleToken) -> IdentityProfile {
    match token {
        PoodleToken::AbigayRoseKone => IdentityProfile { token, bark_rule: BarkRule::BowToggleable, gallop_period_ms: 400.0, petting_gain: 1.040, allow_bow_synthesis: true },
        PoodleToken::AnninneAmelia => IdentityProfile { token, bark_rule: BarkRule::BowToggleable, gallop_period_ms: 400.0, petting_gain: 1.040, allow_bow_synthesis: true },
        PoodleToken::DymondDaisy => IdentityProfile { token, bark_rule: BarkRule::BowToggleable, gallop_period_ms: 400.0, petting_gain: 1.040, allow_bow_synthesis: true },
        PoodleToken::AbigailMarigold => IdentityProfile { token, bark_rule: BarkRule::BowToggleable, gallop_period_ms: 300.0, petting_gain: 1.050, allow_bow_synthesis: true },
        PoodleToken::ClassicWhiteA => IdentityProfile { token, bark_rule: BarkRule::ClassicALocked, gallop_period_ms: 400.0, petting_gain: 1.000, allow_bow_synthesis: false },
        PoodleToken::ClassicWhiteAA => IdentityProfile { token, bark_rule: BarkRule::ClassicAALocked, gallop_period_ms: 300.0, petting_gain: 1.000, allow_bow_synthesis: false },
        PoodleToken::GenericSmall => IdentityProfile { token, bark_rule: BarkRule::GenericSynth, gallop_period_ms: 380.0, petting_gain: 1.000, allow_bow_synthesis: false },
        PoodleToken::GenericYellow => IdentityProfile { token, bark_rule: BarkRule::GenericSynth, gallop_period_ms: 410.0, petting_gain: 1.000, allow_bow_synthesis: false },
        PoodleToken::Unresolved => IdentityProfile { token, bark_rule: BarkRule::None, gallop_period_ms: 0.0, petting_gain: 0.0, allow_bow_synthesis: false },
    }
}
