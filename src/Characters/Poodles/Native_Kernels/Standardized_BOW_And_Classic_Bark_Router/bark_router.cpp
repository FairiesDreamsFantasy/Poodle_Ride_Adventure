// SPDX-License-Identifier: GPL-3.0-or-later
#include "bark_router.hpp"

#include <algorithm>
#include <cmath>
#include <numbers>

namespace pra::poodles::bark {

BarkRouteSpec StandardizedBarkRouter::resolve(CharacterId id, bool preferClassicToggle) noexcept {
    switch (id) {
        case CharacterId::Abigay:
            return {preferClassicToggle ? SynthesisPath::ClassicA : SynthesisPath::BowStandard,
                    685.0, 0.5125, 150.0, 300.0, true};
        case CharacterId::AnninneAmelia:
            return {preferClassicToggle ? SynthesisPath::ClassicA : SynthesisPath::BowStandard,
                    650.0, 0.5000, 120.0, 250.0, true};
        case CharacterId::Dymond:
            return {preferClassicToggle ? SynthesisPath::ClassicAA : SynthesisPath::BowStandard,
                    590.0, 0.5000, 150.0, 300.0, true};
        case CharacterId::Abigail:
            return {preferClassicToggle ? SynthesisPath::ClassicAA : SynthesisPath::BowStandard,
                    715.0, 0.5000, 150.0, 300.0, true};
        case CharacterId::ClassicWhiteA:
            return {SynthesisPath::ClassicA, 640.0, 0.5000, 150.0, 300.0, false};
        case CharacterId::ClassicWhiteAA:
            return {SynthesisPath::ClassicAA, 610.0, 0.5000, 150.0, 300.0, false};
        case CharacterId::OlgaOlivia:
        case CharacterId::Chloe:
            return {SynthesisPath::BabylonianIsolated, 0.0, 0.0, 0.0, 0.0, false};
        case CharacterId::Unknown:
        default:
            return {};
    }
}

double StandardizedBarkRouter::instantaneousPitchHz(const BarkRouteSpec& spec, double tNorm) noexcept {
    if (spec.carrierHz <= 0.0) return 0.0;
    const double u = std::clamp(tNorm, 0.0, 1.0);
    const double glide = (spec.path == SynthesisPath::BowStandard)
        ? (1.0 + 0.14 * std::sin(std::numbers::pi * u))
        : (1.0 - 0.08 * u);
    return spec.carrierHz * glide;
}

} // namespace pra::poodles::bark
