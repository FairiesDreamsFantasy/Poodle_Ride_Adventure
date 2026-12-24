/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Spatial HRTF & Dynamic Echo Engine (C++20 Header)
 */

#ifndef PRA_SPATIAL_HRTF_AND_ECHO_ENGINE_HPP
#define PRA_SPATIAL_HRTF_AND_ECHO_ENGINE_HPP

#include "spatial_hrtf_and_echo_kernel.h"

#include <array>
#include <span>

namespace pra::sound::spatial {

class SpatialHrtfAndEchoEngine {
public:
    explicit SpatialHrtfAndEchoEngine(double sampleRateHz = 48000.0);

    void setCharacterAndArea(pra_echo_character_id_t character,
                             pra_echo_area_class_t area);

    [[nodiscard]] pra_spatial_solution_t
    solveEmitter(const pra_spatial_listener_t& listener,
                 const pra_spatial_source_t& source) const;

    void processStereoWithSpatialEcho(const pra_spatial_solution_t& spatial,
                                      std::span<const float> monoInput,
                                      std::span<float> outLeft,
                                      std::span<float> outRight);

    [[nodiscard]] pra_echo_profile_t activeEchoProfile() const noexcept {
        return echoLeft_.profile;
    }

    void resetEcho();

private:
    double sampleRateHz_;
    pra_echo_delay_line_t echoLeft_;
    pra_echo_delay_line_t echoRight_;
};

} // namespace pra::sound::spatial

#endif // PRA_SPATIAL_HRTF_AND_ECHO_ENGINE_HPP
