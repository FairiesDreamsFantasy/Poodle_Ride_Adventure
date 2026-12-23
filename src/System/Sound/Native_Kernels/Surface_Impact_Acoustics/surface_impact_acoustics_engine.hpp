/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Surface Impact Acoustics Engine (C++20 Header)
 *
 * Type-safe C++20 facade over the SI 32-surface contact acoustics kernel,
 * adding multi-surface transition crossfading, spectral brightness calibration,
 * and deterministic landing envelope telemetry for native audio backends.
 */

#ifndef PRA_SURFACE_IMPACT_ACOUSTICS_ENGINE_HPP
#define PRA_SURFACE_IMPACT_ACOUSTICS_ENGINE_HPP

#include "surface_impact_acoustics_kernel.h"

#include <array>
#include <cstdint>
#include <span>
#include <string_view>
#include <vector>

namespace pra::sound::acoustics {

struct SurfaceAcousticSummary {
    pra_sia_surface_id_t id;
    std::string_view name;
    double longitudinalSpeedMps;
    double acousticImpedanceRayl;
    double hoofTransmissionCoeff;
    double brightnessIndex;
    bool isIndoor;
    bool isOutdoor;
    bool isGranular;
    bool isLowFriction;
};

struct BlendedImpactConfig {
    pra_sia_surface_id_t primarySurface;
    pra_sia_surface_id_t secondarySurface;
    double secondaryBlendWeight; /* 0.0 = pure primary, 1.0 = pure secondary */
    pra_sia_character_class_t characterClass;
    double massKg;
    double verticalSpeedMps;
    double horizontalSpeedMps;
    double pawRadiusM;
    double wetness;
    std::uint32_t seed;
};

class SurfaceImpactAcousticsEngine {
public:
    explicit SurfaceImpactAcousticsEngine(double sampleRateHz = 48000.0,
                                          std::uint32_t seed = 0x51A2026u);

    [[nodiscard]] SurfaceAcousticSummary inspectSurface(pra_sia_surface_id_t id) const;
    [[nodiscard]] std::array<SurfaceAcousticSummary, PRA_SIA_SURFACE_COUNT>
    buildCatalogSummaries() const;

    [[nodiscard]] bool solveLanding(const pra_sia_impact_event_t& evt,
                                    pra_sia_landing_plan_t& outPlan) const;

    [[nodiscard]] bool solveBlendedBoundaryLanding(const BlendedImpactConfig& cfg,
                                                   pra_sia_landing_plan_t& outPlan) const;

    std::size_t renderMono(const pra_sia_landing_plan_t& plan,
                           std::span<float> outputBuffer);

    [[nodiscard]] double computeRmsDb(std::span<const float> pcm) const;
    [[nodiscard]] double sampleRate() const noexcept { return sampleRateHz_; }

private:
    double sampleRateHz_;
    pra_sia_synth_state_t synthState_;
};

} // namespace pra::sound::acoustics

#endif // PRA_SURFACE_IMPACT_ACOUSTICS_ENGINE_HPP
