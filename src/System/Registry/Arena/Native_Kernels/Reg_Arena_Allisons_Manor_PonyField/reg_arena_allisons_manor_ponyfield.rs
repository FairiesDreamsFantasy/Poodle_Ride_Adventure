// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_REG_ARA_LEN: f64 = 20000.0;
pub const PRA_REG_ARA_ENC: f64 = 10000.0;
pub const PRA_REG_ARA_R: f64 = 1000.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraRegArAlnMetrics {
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

pub fn pra_reg_ar_aln_evaluate(alpha: f64, beta: f64, gamma: f64) -> PraRegArAlnMetrics {
    let a = if alpha.is_finite() { alpha.abs() } else { 0.0 };
    let b = if beta.is_finite() { beta.abs() } else { 0.0 };
    let g = if gamma.is_finite() { gamma.abs() } else { 0.0 };
    let denom = if PRA_REG_ARA_ENC > 1e-9 { PRA_REG_ARA_ENC } else { 1.0 };
    let primary = (a * 0.6180339887 + b * 0.3819660113 + PRA_REG_ARA_LEN) / denom;
    let damped = primary / (1.0 + (-0.15 * (g + 1.0)).exp());
    let margin = (a + b + PRA_REG_ARA_R) / (PRA_REG_ARA_LEN.abs() + PRA_REG_ARA_R.abs() + 1.0);
    let mut h = fnv_step(2166136261, (primary * 100.0).round() as u32);
    h = fnv_step(h, (damped * 100.0).round() as u32);
    PraRegArAlnMetrics {
        primary_score: primary,
        damped_response: damped,
        normalized_margin: margin,
        signature_hash: h,
        compliant: primary.is_finite() && damped.is_finite() && primary >= 0.0,
    }
}

pub fn pra_reg_ar_aln_verify_invariants() -> bool {
    let m = pra_reg_ar_aln_evaluate(20000.0, 10000.0, 1000.0);
    m.compliant && m.signature_hash != 0
}
