// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_MOD_TCH_MIN_PX: f64 = 44.0;
pub const PRA_MOD_TCH_GAP_PX: f64 = 8.0;
pub const PRA_MOD_TCH_Z: f64 = 120.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraModTchHitMetrics {
    pub primary_score: f64,
    pub damped_response: f64,
    pub normalized_margin: f64,
    pub signature_hash: u32,
    pub compliant: bool,
}

#[inline]
fn fnv_step(mut h: u32, v: u32) -> u32 {
    h ^= v & 0xFF;
    h = h.wrapping_mul(16777619);
    h ^= (v >> 8) & 0xFF;
    h.wrapping_mul(16777619)
}

pub fn pra_mod_tch_hit_evaluate(alpha: f64, beta: f64, gamma: f64) -> PraModTchHitMetrics {
    let a = if alpha.is_finite() { alpha.abs() } else { 0.0 };
    let b = if beta.is_finite() { beta.abs() } else { 0.0 };
    let g = if gamma.is_finite() { gamma.abs() } else { 0.0 };
    let denom = if PRA_MOD_TCH_GAP_PX > 1e-9 { PRA_MOD_TCH_GAP_PX } else { 1.0 };
    let primary = (a * 0.6180339887 + b * 0.3819660113 + PRA_MOD_TCH_MIN_PX) / denom;
    let damped = primary / (1.0 + (-0.15 * (g + 1.0)).exp());
    let margin = (a + b + PRA_MOD_TCH_Z) / (PRA_MOD_TCH_MIN_PX.abs() + PRA_MOD_TCH_Z.abs() + 1.0);
    let mut h = fnv_step(2166136261, (primary * 100.0).round() as u32);
    h = fnv_step(h, (damped * 100.0).round() as u32);
    PraModTchHitMetrics {
        primary_score: primary,
        damped_response: damped,
        normalized_margin: margin,
        signature_hash: h,
        compliant: primary.is_finite() && damped.is_finite() && primary >= 0.0,
    }
}

pub fn pra_mod_tch_hit_verify_invariants() -> bool {
    let m = pra_mod_tch_hit_evaluate(48.0, 8.0, 1.0);
    m.compliant && m.signature_hash != 0
}
