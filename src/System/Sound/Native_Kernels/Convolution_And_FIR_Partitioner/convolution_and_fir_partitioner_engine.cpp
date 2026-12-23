/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — FIR Partitioned Convolution Engine (C++20 Implementation)
 */

#include "convolution_and_fir_partitioner_engine.hpp"

#include <algorithm>
#include <array>

namespace pra::sound::convolution {

FirConvolutionAndIsmEngine::FirConvolutionAndIsmEngine(double sampleRateHz)
    : sampleRateHz_(std::clamp(sampleRateHz, 8000.0, 192000.0)),
      convolver_{} {
    pra_fir_init(&convolver_, nullptr, 1u);
}

void FirConvolutionAndIsmEngine::designLowpassFilter(std::uint32_t taps,
                                                     double cutoffHz,
                                                     double stopbandDb) {
    std::array<float, PRA_FIR_MAX_TAPS> coeffs{};
    const std::uint32_t n = pra_fir_design_lowpass(coeffs.data(), taps, sampleRateHz_,
                                                   cutoffHz, stopbandDb);
    pra_fir_init(&convolver_, coeffs.data(), n);
}

void FirConvolutionAndIsmEngine::designBandpassFilter(std::uint32_t taps,
                                                      double lowHz,
                                                      double highHz,
                                                      double stopbandDb) {
    std::array<float, PRA_FIR_MAX_TAPS> coeffs{};
    const std::uint32_t n = pra_fir_design_bandpass(coeffs.data(), taps, sampleRateHz_,
                                                    lowHz, highHz, stopbandDb);
    pra_fir_init(&convolver_, coeffs.data(), n);
}

std::size_t FirConvolutionAndIsmEngine::synthesizeRoomEarlyIr(const pra_ism_room_t& room,
                                                            pra_ism_point_t src,
                                                            pra_ism_point_t dst,
                                                            int maxOrder) {
    std::array<pra_ism_tap_t, PRA_ISM_MAX_REFLECTIONS> taps{};
    const std::uint32_t count = pra_ism_compute_reflections(
        &room, src, dst, maxOrder, taps.data(), PRA_ISM_MAX_REFLECTIONS);

    std::array<float, PRA_FIR_MAX_TAPS> ir{};
    const std::size_t len = pra_ism_render_ir(taps.data(), count, sampleRateHz_,
                                              ir.data(), PRA_FIR_MAX_TAPS);
    pra_fir_init(&convolver_, ir.data(), static_cast<std::uint32_t>(std::max<std::size_t>(1u, len)));
    return len;
}

void FirConvolutionAndIsmEngine::processBlock(std::span<const float> in,
                                              std::span<float> out) {
    const std::size_t frames = std::min(in.size(), out.size());
    if (frames == 0u) return;
    pra_fir_process_block(&convolver_, in.data(), out.data(), frames);
}

pra_partition_plan_t
FirConvolutionAndIsmEngine::planPartitioning(std::uint32_t irLength,
                                             std::uint32_t blockSize) const noexcept {
    pra_partition_plan_t plan{};
    pra_partition_compute_plan(irLength, blockSize, &plan);
    return plan;
}

void FirConvolutionAndIsmEngine::reset() {
    pra_fir_reset(&convolver_);
}

} // namespace pra::sound::convolution
