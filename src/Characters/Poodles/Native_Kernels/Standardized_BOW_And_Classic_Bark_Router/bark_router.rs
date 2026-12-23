// SPDX-License-Identifier: GPL-3.0-or-later

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BarkCharacterId {
    Unknown,
    Abigay,
    AnninneAmelia,
    Dymond,
    Abigail,
    ClassicWhiteA,
    ClassicWhiteAA,
    OlgaOlivia,
    Chloe,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BarkSynthesisPath {
    RejectedZeroFallback,
    BowStandard,
    ClassicA,
    ClassicAA,
    BabylonianIsolated,
}

#[derive(Debug, Clone, Copy)]
pub struct BarkRouteSpec {
    pub path: BarkSynthesisPath,
    pub carrier_hz: f64,
    pub peak_gain: f64,
    pub echo_tap1_ms: f64,
    pub echo_tap2_ms: f64,
    pub allow_bow_toggle: bool,
}

pub fn resolve_bark_route(id: BarkCharacterId, prefer_classic: bool) -> BarkRouteSpec {
    match id {
        BarkCharacterId::Abigay => BarkRouteSpec {
            path: if prefer_classic { BarkSynthesisPath::ClassicA } else { BarkSynthesisPath::BowStandard },
            carrier_hz: 685.0,
            peak_gain: 0.5125,
            echo_tap1_ms: 150.0,
            echo_tap2_ms: 300.0,
            allow_bow_toggle: true,
        },
        BarkCharacterId::AnninneAmelia => BarkRouteSpec {
            path: if prefer_classic { BarkSynthesisPath::ClassicA } else { BarkSynthesisPath::BowStandard },
            carrier_hz: 650.0,
            peak_gain: 0.5000,
            echo_tap1_ms: 120.0,
            echo_tap2_ms: 250.0,
            allow_bow_toggle: true,
        },
        BarkCharacterId::Dymond => BarkRouteSpec {
            path: if prefer_classic { BarkSynthesisPath::ClassicAA } else { BarkSynthesisPath::BowStandard },
            carrier_hz: 590.0,
            peak_gain: 0.5000,
            echo_tap1_ms: 150.0,
            echo_tap2_ms: 300.0,
            allow_bow_toggle: true,
        },
        BarkCharacterId::Abigail => BarkRouteSpec {
            path: if prefer_classic { BarkSynthesisPath::ClassicAA } else { BarkSynthesisPath::BowStandard },
            carrier_hz: 715.0,
            peak_gain: 0.5000,
            echo_tap1_ms: 150.0,
            echo_tap2_ms: 300.0,
            allow_bow_toggle: true,
        },
        BarkCharacterId::ClassicWhiteA => BarkRouteSpec {
            path: BarkSynthesisPath::ClassicA,
            carrier_hz: 640.0,
            peak_gain: 0.5000,
            echo_tap1_ms: 150.0,
            echo_tap2_ms: 300.0,
            allow_bow_toggle: false,
        },
        BarkCharacterId::ClassicWhiteAA => BarkRouteSpec {
            path: BarkSynthesisPath::ClassicAA,
            carrier_hz: 610.0,
            peak_gain: 0.5000,
            echo_tap1_ms: 150.0,
            echo_tap2_ms: 300.0,
            allow_bow_toggle: false,
        },
        BarkCharacterId::OlgaOlivia | BarkCharacterId::Chloe => BarkRouteSpec {
            path: BarkSynthesisPath::BabylonianIsolated,
            carrier_hz: 0.0,
            peak_gain: 0.0,
            echo_tap1_ms: 0.0,
            echo_tap2_ms: 0.0,
            allow_bow_toggle: false,
        },
        BarkCharacterId::Unknown => BarkRouteSpec {
            path: BarkSynthesisPath::RejectedZeroFallback,
            carrier_hz: 0.0,
            peak_gain: 0.0,
            echo_tap1_ms: 0.0,
            echo_tap2_ms: 0.0,
            allow_bow_toggle: false,
        },
    }
}
