// SPDX-License-Identifier: GPL-3.0-or-later
//! hardware_virt_boot_verifier.rs — Rust scientific boot verifier & Zero-Fallback auditor

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BarkRoute { ModernBow, ClassicA, BabylonianNoise }

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum NoseStandard { WarmDry, ColdWet }

#[derive(Debug, Clone, Copy)]
pub struct DisambiguationRecord {
    pub character_id: u32,
    pub bark_route: BarkRoute,
    pub nose: NoseStandard,
    pub gallop_period_ms: u32,
    pub petting_gain: f64,
    pub uses_crafted_jump: bool,
    pub head_stability_locked: bool,
}

pub fn disambiguate_character(id: u32) -> Option<DisambiguationRecord> {
    match id {
        1 | 2 | 3 => Some(DisambiguationRecord {
            character_id: id, bark_route: BarkRoute::ModernBow, nose: NoseStandard::WarmDry,
            gallop_period_ms: 400, petting_gain: 1.040, uses_crafted_jump: true, head_stability_locked: true,
        }),
        4 => Some(DisambiguationRecord {
            character_id: 4, bark_route: BarkRoute::ModernBow, nose: NoseStandard::WarmDry,
            gallop_period_ms: 300, petting_gain: 1.050, uses_crafted_jump: true, head_stability_locked: true,
        }),
        5 => Some(DisambiguationRecord {
            character_id: 5, bark_route: BarkRoute::ClassicA, nose: NoseStandard::WarmDry,
            gallop_period_ms: 400, petting_gain: 1.040, uses_crafted_jump: true, head_stability_locked: true,
        }),
        90 | 91 => Some(DisambiguationRecord {
            character_id: id, bark_route: BarkRoute::BabylonianNoise, nose: NoseStandard::ColdWet,
            gallop_period_ms: 0, petting_gain: 0.0, uses_crafted_jump: false, head_stability_locked: false,
        }),
        _ => None, // Strict Zero-Fallback Policy
    }
}

pub fn estimate_canvas_ram_mb(w_px: f64, h_px: f64, dpr: f64, buffers: u32) -> f64 {
    if w_px <= 0.0 || h_px <= 0.0 || dpr <= 0.0 || buffers == 0 { return 0.0; }
    (w_px * dpr * h_px * dpr * 4.0 * buffers as f64) / (1024.0 * 1024.0)
}
