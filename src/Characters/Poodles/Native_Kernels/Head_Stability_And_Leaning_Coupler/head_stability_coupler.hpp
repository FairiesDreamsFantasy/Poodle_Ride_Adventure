// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstdint>

namespace pra::poodles::head_coupler {

enum class CraftedPoodle : std::uint8_t {
    AbigayRoseKone = 1,
    AnninneAmelia = 2,
    DymondDaisy = 3,
    AbigailMarigold = 4
};

struct CouplerSolution {
    double poodleYOffset{};
    double riderLeanYOffset{};
    double headYOffset{};
    double cervicalPitchCompRad{};
    double collarTensionN{};
    double gripExtensionNorm{};
    bool invariantHolds{true};
};

class HeadStabilityCoupler {
public:
    static constexpr double kMaxLeanRad = 0.6632251157578452;
    static constexpr double kCollarStiffness = 185.0;
    static constexpr double kCollarDamping = 24.5;

    explicit HeadStabilityCoupler(CraftedPoodle poodle) noexcept : poodle_(poodle) {}

    [[nodiscard]] CouplerSolution solve(
        double poodleYOffset,
        double riderLeanAngleRad,
        double riderMassKg,
        double gallopAccelMps2
    ) const noexcept;

    [[nodiscard]] CraftedPoodle poodle() const noexcept { return poodle_; }

private:
    CraftedPoodle poodle_;
};

} // namespace pra::poodles::head_coupler
