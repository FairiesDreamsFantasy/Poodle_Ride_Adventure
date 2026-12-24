// SPDX-License-Identifier: GPL-3.0-or-later
#include "nose_hygrometry.hpp"

#include <algorithm>
#include <cmath>
#include <numbers>

namespace pra::poodles::nose {

NoseStandard NoseHygrometrySolver::classify(NoseBreedId id) noexcept {
    switch (id) {
        case NoseBreedId::Abigay:
        case NoseBreedId::AnninneAmelia:
        case NoseBreedId::Dymond:
        case NoseBreedId::Abigail:
            return NoseStandard::StandardA_WarmDry;
        case NoseBreedId::OlgaOlivia:
            return NoseStandard::StandardC_ColdWet;
        case NoseBreedId::Unknown:
        default:
            return NoseStandard::Rejected;
    }
}

double NoseHygrometrySolver::cauchyWaterIor(double wavelengthNm) noexcept {
    const double um = std::clamp(wavelengthNm, 380.0, 750.0) * 1e-3;
    return 1.3242 + 0.00304 / (um * um);
}

double NoseHygrometrySolver::smithGeometry(double ndv, double ndl, double roughness) noexcept {
    const double v = std::clamp(ndv, 1e-4, 1.0);
    const double l = std::clamp(ndl, 1e-4, 1.0);
    const double r = std::clamp(roughness, 0.02, 1.0);
    const double k = ((r + 1.0) * (r + 1.0)) / 8.0;
    return (v / (v * (1.0 - k) + k)) * (l / (l * (1.0 - k) + k));
}

NoseBrdfSample NoseHygrometrySolver::evaluate(
    NoseBreedId id,
    double ndl,
    double ndv,
    double ndh,
    double humidityNorm
) noexcept {
    NoseBrdfSample out{};
    out.standard = classify(id);
    if (out.standard == NoseStandard::Rejected) return out;

    const double cNdl = std::clamp(ndl, 0.0, 1.0);
    const double cNdv = std::clamp(ndv, 1e-3, 1.0);
    const double cNdh = std::clamp(ndh, 0.0, 1.0);
    const double hum = std::clamp(humidityNorm, 0.0, 1.0);

    if (out.standard == NoseStandard::StandardA_WarmDry) {
        out.warmAndDry = true;
        out.surfaceTempC = 36.8 - 0.15 * hum;
        out.moistureFilmUm = 0.0;
        out.effectiveRoughness = kDryRoughness;
        const double a = kDryRoughness * kDryRoughness;
        const double a2 = a * a;
        const double denom = (cNdh * cNdh) * (a2 - 1.0) + 1.0;
        const double ndf = a2 / (std::numbers::pi * denom * denom + 1e-12);
        const double geom = smithGeometry(cNdv, cNdl, kDryRoughness);
        const double fres = 0.048 + 0.952 * std::pow(1.0 - cNdh, 5.0);
        out.smithGgxSpecular = (ndf * geom * fres) / (4.0 * cNdv * std::max(cNdl, 1e-3) + 1e-6);
        out.mirrorCatchlightGain = std::clamp(0.35 + 1.25 * out.smithGgxSpecular, 0.35, 1.85);
        out.iorRgb = {1.49, 1.50, 1.51};
    } else {
        out.warmAndDry = false;
        out.surfaceTempC = 26.4 - 1.8 * (1.0 - hum);
        out.moistureFilmUm = 14.0 + 18.0 * hum;
        out.effectiveRoughness = kWetRoughness;
        out.iorRgb = {cauchyWaterIor(650.0), cauchyWaterIor(532.0), cauchyWaterIor(460.0)};
        const double f0w = std::pow((kWaterIor - 1.0) / (kWaterIor + 1.0), 2.0);
        const double a = kWetRoughness * kWetRoughness;
        const double a2 = a * a;
        const double denom = (cNdh * cNdh) * (a2 - 1.0) + 1.0;
        const double ndf = a2 / (std::numbers::pi * denom * denom + 1e-12);
        const double geom = smithGeometry(cNdv, cNdl, kWetRoughness);
        const double fres = f0w + (1.0 - f0w) * std::pow(1.0 - cNdh, 5.0);
        out.smithGgxSpecular = (ndf * geom * fres) / (4.0 * cNdv * std::max(cNdl, 1e-3) + 1e-6);
        out.mirrorCatchlightGain = std::clamp(0.15 + 0.90 * out.smithGgxSpecular, 0.15, 1.40);
    }
    return out;
}

} // namespace pra::poodles::nose
