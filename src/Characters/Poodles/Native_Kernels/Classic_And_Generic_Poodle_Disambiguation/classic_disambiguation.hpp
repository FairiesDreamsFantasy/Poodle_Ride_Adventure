// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstdint>
#include <string_view>

namespace pra::poodles::disambiguation {

enum class PoodleToken : std::uint8_t {
    Unresolved = 0,
    AbigayRoseKone = 1,
    AnninneAmelia = 2,
    DymondDaisy = 3,
    AbigailMarigold = 4,
    ClassicWhiteA = 5,
    ClassicWhiteAA = 6,
    GenericSmall = 7,
    GenericYellow = 8
};

enum class BarkRoutingRule : std::uint8_t {
    None = 0,
    BowToggleable = 1,
    ClassicALocked = 2,
    ClassicAALocked = 3,
    GenericSynth = 4
};

struct IdentityProfile {
    PoodleToken token{PoodleToken::Unresolved};
    BarkRoutingRule barkRule{BarkRoutingRule::None};
    std::uint32_t coatRgb{0};
    std::uint32_t accentRgb{0};
    std::uint32_t skinRgb{0};
    double gallopPeriodMs{0.0};
    double pettingGain{0.0};
    double shoulderHeightCm{0.0};
    bool allowBowSynthesis{false};
};

class ClassicAndGenericDisambiguator {
public:
    [[nodiscard]] static PoodleToken disambiguateSlug(std::string_view slug) noexcept;
    [[nodiscard]] static IdentityProfile resolveProfile(PoodleToken token) noexcept;
    [[nodiscard]] static bool classicLockedNonBow(const IdentityProfile& p) noexcept;
};

} // namespace pra::poodles::disambiguation
