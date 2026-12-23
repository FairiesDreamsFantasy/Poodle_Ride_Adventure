/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_ECHO_ROOM_ACOUSTICS_HPP
#define PRA_PDL_ECHO_ROOM_ACOUSTICS_HPP

#include "echo_room_acoustics.h"
#include <array>
#include <vector>

namespace pra::poodles::acoustics {

class EchoDelayProcessor final {
public:
    explicit EchoDelayProcessor(double sample_rate_hz = 48000.0, uint32_t max_delay_samples = 65536u);

    [[nodiscard]] PraPdlEchoTapProfile Configure(
        PraPdlEchoPoodleId poodle,
        PraPdlEchoAreaId area,
        double listener_distance_m = 4.0,
        double temp_c = 21.0
    );

    [[nodiscard]] std::vector<PraPdlStereoSample> Process(const std::vector<double> &mono_in);
    [[nodiscard]] std::array<double, PRA_PDL_ECHO_BANDS> ComputeBandRt60s(PraPdlEchoAreaId area) const;
    [[nodiscard]] const PraPdlEchoTapProfile &CurrentProfile() const noexcept { return profile_; }

private:
    std::vector<double> buf_l_;
    std::vector<double> buf_r_;
    PraPdlEchoDelayState state_{};
    PraPdlEchoTapProfile profile_{};
};

} // namespace pra::poodles::acoustics

#endif /* PRA_PDL_ECHO_ROOM_ACOUSTICS_HPP */
