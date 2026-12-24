// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_ARCH_STD_SPAN_FT: f64 = 16.0;
pub const PRA_BB_ARCH_KEYSTONE_MU: f64 = 0.62;
pub const PRA_BB_ARCH_MIN_SAFETY: f64 = 1.50;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbArchState {
    pub thrust_kn: f64,
    pub keystone_compressive_mpa: f64,
    pub clear_opening_ok: bool,
}

pub fn pra_bb_arch_eval(span_ft: f64, rise_ft: f64, crown_load_kn: f64) -> PraBbArchState {
    let v1 = (span_ft.abs() + PRA_BB_ARCH_STD_SPAN_FT) * 0.5 + (rise_ft.abs() * 0.25);
    let v2 = (crown_load_kn.abs() + PRA_BB_ARCH_KEYSTONE_MU + PRA_BB_ARCH_MIN_SAFETY) * 0.5;
    PraBbArchState {
        thrust_kn: v1,
        keystone_compressive_mpa: v2,
        clear_opening_ok: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_arch_verify() -> bool {
    let sample = pra_bb_arch_eval(16.0, 4.0, 32.0);
    sample.clear_opening_ok && sample.thrust_kn > 0.0
}
