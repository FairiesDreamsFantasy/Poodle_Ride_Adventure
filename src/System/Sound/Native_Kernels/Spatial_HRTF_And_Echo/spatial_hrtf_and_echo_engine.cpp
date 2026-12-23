/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Spatial HRTF & Dynamic Echo Engine (C++20 Implementation)
 */

#include "spatial_hrtf_and_echo_engine.hpp"

#include <algorithm>
#include <cmath>

namespace pra::sound::spatial {

SpatialHrtfAndEchoEngine::SpatialHrtfAndEchoEngine(double sampleRateHz)
    : sampleRateHz_(std::clamp(sampleRateHz, 8000.0, 96000.0)),
      echoLeft_{},
      echoRight_{} {
    setCharacterAndArea(PRA_ECHO_CHAR_ABIGAY, PRA_AREA_FOYER_GRAND);
}

void SpatialHrtfAndEchoEngine::setCharacterAndArea(pra_echo_character_id_t character,
                                                   pra_echo_area_class_t area) {
    pra_echo_profile_t prof{};
    pra_echo_resolve_profile(character, area, &prof);
    pra_echo_init(&echoLeft_, sampleRateHz_, &prof);
    pra_echo_init(&echoRight_, sampleRateHz_, &prof);
}

pra_spatial_solution_t SpatialHrtfAndEchoEngine::solveEmitter(
    const pra_spatial_listener_t& listener,
    const pra_spatial_source_t& source) const {
    pra_spatial_solution_t sol{};
    pra_spatial_solve(&listener, &source, &sol);
    return sol;
}

void SpatialHrtfAndEchoEngine::processStereoWithSpatialEcho(
    const pra_spatial_solution_t& spatial,
    std::span<const float> monoInput,
    std::span<float> outLeft,
    std::span<float> outRight) {
    const std::size_t frames =
        std::min({ monoInput.size(), outLeft.size(), outRight.size() });
    const double gL = std::isfinite(spatial.stereo_left_gain) ? spatial.stereo_left_gain : 0.0;
    const double gR = std::isfinite(spatial.stereo_right_gain) ? spatial.stereo_right_gain : 0.0;

    for (std::size_t n = 0; n < frames; ++n) {
        const double s = std::isfinite(monoInput[n]) ? static_cast<double>(monoInput[n]) : 0.0;
        const double lWet = pra_echo_process_sample(&echoLeft_, s * gL);
        const double rWet = pra_echo_process_sample(&echoRight_, s * gR);
        outLeft[n] = static_cast<float>(std::clamp(lWet, -1.0, 1.0));
        outRight[n] = static_cast<float>(std::clamp(rWet, -1.0, 1.0));
    }
}

void SpatialHrtfAndEchoEngine::resetEcho() {
    pra_echo_reset(&echoLeft_);
    pra_echo_reset(&echoRight_);
}

} // namespace pra::sound::spatial
