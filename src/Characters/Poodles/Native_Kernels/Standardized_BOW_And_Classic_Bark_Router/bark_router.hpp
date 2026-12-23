// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstdint>

namespace pra::poodles::bark {

enum class CharacterId : std::uint8_t {
    Unknown = 0,
    Abigay = 1,
    AnninneAmelia = 2,
    Dymond = 3,
    Abigail = 4,
    ClassicWhiteA = 5,
    ClassicWhiteAA = 6,
    OlgaOlivia = 7,
    Chloe = 8
};

enum class SynthesisPath : std::uint8_t {
    RejectedZeroFallback = 0,
    BowStandard = 1,
    ClassicA = 2,
    ClassicAA = 3,
    BabylonianIsolated = 4
};

struct BarkRouteSpec {
    SynthesisPath path{SynthesisPath::RejectedZeroFallback};
    double carrierHz{0.0};
    double peakGain{0.0};
    double echoTap1Ms{0.0};
    double echoTap2Ms{0.0};
    bool allowBowToggle{false};
};

class StandardizedBarkRouter {
public:
    [[nodiscard]] static BarkRouteSpec resolve(CharacterId id, bool preferClassicToggle) noexcept;
    [[nodiscard]] static double instantaneousPitchHz(const BarkRouteSpec& spec, double tNorm) noexcept;
};

} // namespace pra::poodles::bark
