/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — FIR Partitioned Convolution Engine (C++20 Header)
 */

#ifndef PRA_CONVOLUTION_AND_FIR_PARTITIONER_ENGINE_HPP
#define PRA_CONVOLUTION_AND_FIR_PARTITIONER_ENGINE_HPP

#include "convolution_and_fir_partitioner_kernel.h"

#include <cstdint>
#include <span>
#include <vector>

namespace pra::sound::convolution {

class FirConvolutionAndIsmEngine {
public:
    explicit FirConvolutionAndIsmEngine(double sampleRateHz = 48000.0);

    void designLowpassFilter(std::uint32_t taps, double cutoffHz, double stopbandDb = 60.0);
    void designBandpassFilter(std::uint32_t taps, double lowHz, double highHz, double stopbandDb = 60.0);

    std::size_t synthesizeRoomEarlyIr(const pra_ism_room_t& room,
                                      pra_ism_point_t src,
                                      pra_ism_point_t dst,
                                      int maxOrder = 2);

    void processBlock(std::span<const float> in, std::span<float> out);
    [[nodiscard]] pra_partition_plan_t planPartitioning(std::uint32_t irLength,
                                                        std::uint32_t blockSize) const noexcept;
    void reset();

private:
    double sampleRateHz_;
    pra_fir_convolver_t convolver_;
};

} // namespace pra::sound::convolution

#endif // PRA_CONVOLUTION_AND_FIR_PARTITIONER_ENGINE_HPP
