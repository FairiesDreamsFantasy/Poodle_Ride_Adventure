// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <array>
#include <cstdint>

namespace pra::poodles::nose {

enum class NoseStandard : std::uint8_t {
    Rejected = 0,
    StandardA_WarmDry = 1,
    StandardC_ColdWet = 2
};

enum class NoseBreedId : std::uint8_t {
    Unknown = 0,
    Abigay = 1,
    AnninneAmelia = 2,
    Dymond = 3,
    Abigail = 4,
    OlgaOlivia = 5
};

struct NoseBrdfSample {
    NoseStandard standard{NoseStandard::Rejected};
    double surfaceTempC{};
    double moistureFilmUm{};
    double effectiveRoughness{1.0};
    double smithGgxSpecular{};
    double mirrorCatchlightGain{};
    std::array<double, 3> iorRgb{1.0, 1.0, 1.0};
    bool warmAndDry{false};
};

class NoseHygrometrySolver {
public:
    static constexpr double kDryRoughness = 0.140;
    static constexpr double kWetRoughness = 0.032;
    static constexpr double kWaterIor = 1.333;

    [[nodiscard]] static NoseStandard classify(NoseBreedId id) noexcept;
    [[nodiscard]] static double cauchyWaterIor(double wavelengthNm) noexcept;
    [[nodiscard]] static double smithGeometry(double ndv, double ndl, double roughness) noexcept;
    [[nodiscard]] static NoseBrdfSample evaluate(
        NoseBreedId id,
        double ndl,
        double ndv,
        double ndh,
        double humidityNorm
    ) noexcept;
};

} // namespace pra::poodles::nose
