// SPDX-License-Identifier: GPL-3.0-or-later

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum NoseStandard {
    Rejected = 0,
    StandardAWarmDry = 1,
    StandardCColdWet = 2,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum NoseBreedId {
    Unknown = 0,
    Abigay = 1,
    AnninneAmelia = 2,
    Dymond = 3,
    Abigail = 4,
    OlgaOlivia = 5,
}

#[derive(Debug, Clone, Copy)]
pub struct NoseBrdfResult {
    pub standard: NoseStandard,
    pub surface_temp_c: f64,
    pub moisture_film_um: f64,
    pub roughness: f64,
    pub smith_ggx_specular: f64,
    pub mirror_catchlight_gain: f64,
    pub warm_and_dry: bool,
}

pub fn classify_nose(id: NoseBreedId) -> NoseStandard {
    match id {
        NoseBreedId::Abigay | NoseBreedId::AnninneAmelia | NoseBreedId::Dymond | NoseBreedId::Abigail => {
            NoseStandard::StandardAWarmDry
        }
        NoseBreedId::OlgaOlivia => NoseStandard::StandardCColdWet,
        NoseBreedId::Unknown => NoseStandard::Rejected,
    }
}

pub fn smith_geometry(ndv: f64, ndl: f64, roughness: f64) -> f64 {
    let v = ndv.clamp(1e-4, 1.0);
    let l = ndl.clamp(1e-4, 1.0);
    let r = roughness.clamp(0.02, 1.0);
    let k = (r + 1.0).powi(2) / 8.0;
    (v / (v * (1.0 - k) + k)) * (l / (l * (1.0 - k) + k))
}

pub fn evaluate_nose_brdf(id: NoseBreedId, ndl: f64, ndv: f64, ndh: f64, humidity: f64) -> NoseBrdfResult {
    let std_mode = classify_nose(id);
    if std_mode == NoseStandard::Rejected {
        return NoseBrdfResult {
            standard: std_mode,
            surface_temp_c: 0.0,
            moisture_film_um: 0.0,
            roughness: 1.0,
            smith_ggx_specular: 0.0,
            mirror_catchlight_gain: 0.0,
            warm_and_dry: false,
        };
    }
    let l = ndl.clamp(0.0, 1.0);
    let v = ndv.clamp(1e-3, 1.0);
    let h = ndh.clamp(0.0, 1.0);
    let hum = humidity.clamp(0.0, 1.0);
    let dry = std_mode == NoseStandard::StandardAWarmDry;
    let rough = if dry { 0.140 } else { 0.032 };
    let a = rough * rough;
    let a2 = a * a;
    let denom = (h * h) * (a2 - 1.0) + 1.0;
    let ndf = a2 / (std::f64::consts::PI * denom * denom + 1e-12);
    let f0 = if dry { 0.048 } else { ((1.333_f64 - 1.0) / 2.333).powi(2) };
    let fres = f0 + (1.0 - f0) * (1.0 - h).powi(5);
    let spec = (ndf * smith_geometry(v, l, rough) * fres) / (4.0 * v * l.max(1e-3) + 1e-6);
    let gain = if dry { (0.35 + 1.25 * spec).clamp(0.35, 1.85) } else { (0.15 + 0.90 * spec).clamp(0.15, 1.40) };
    NoseBrdfResult {
        standard: std_mode,
        surface_temp_c: if dry { 36.8 - 0.15 * hum } else { 26.4 - 1.8 * (1.0 - hum) },
        moisture_film_um: if dry { 0.0 } else { 14.0 + 18.0 * hum },
        roughness: rough,
        smith_ggx_specular: spec,
        mirror_catchlight_gain: gain,
        warm_and_dry: dry,
    }
}
