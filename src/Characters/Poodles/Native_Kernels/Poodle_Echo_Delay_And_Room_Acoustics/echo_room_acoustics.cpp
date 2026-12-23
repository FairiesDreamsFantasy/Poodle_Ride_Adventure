/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "echo_room_acoustics.hpp"

namespace pra::poodles::acoustics {

EchoDelayProcessor::EchoDelayProcessor(double sample_rate_hz, uint32_t max_delay_samples)
    : buf_l_(max_delay_samples < 64u ? 64u : max_delay_samples, 0.0),
      buf_r_(max_delay_samples < 64u ? 64u : max_delay_samples, 0.0) {
    pra_pdl_echo_state_init(
        &state_,
        buf_l_.data(),
        buf_r_.data(),
        static_cast<uint32_t>(buf_l_.size()),
        sample_rate_hz
    );
    profile_ = pra_pdl_echo_build_profile(PRA_PDL_ECHO_ABIGAY, PRA_PDL_AREA_FOYER, 4.0, 21.0);
}

PraPdlEchoTapProfile EchoDelayProcessor::Configure(
    PraPdlEchoPoodleId poodle,
    PraPdlEchoAreaId area,
    double listener_distance_m,
    double temp_c
) {
    profile_ = pra_pdl_echo_build_profile(poodle, area, listener_distance_m, temp_c);
    return profile_;
}

std::vector<PraPdlStereoSample> EchoDelayProcessor::Process(const std::vector<double> &mono_in) {
    std::vector<PraPdlStereoSample> out(mono_in.size());
    if (!mono_in.empty()) {
        pra_pdl_echo_process_block(&state_, &profile_, mono_in.data(), out.data(), mono_in.size());
    }
    return out;
}

std::array<double, PRA_PDL_ECHO_BANDS> EchoDelayProcessor::ComputeBandRt60s(PraPdlEchoAreaId area) const {
    const PraPdlRoomAcousticSpec spec = pra_pdl_echo_get_room_spec(area);
    std::array<double, PRA_PDL_ECHO_BANDS> bands{};
    for (uint32_t b = 0u; b < PRA_PDL_ECHO_BANDS; ++b) {
        bands[b] = pra_pdl_echo_compute_eyring_rt60(&spec, b);
    }
    return bands;
}

} // namespace pra::poodles::acoustics
