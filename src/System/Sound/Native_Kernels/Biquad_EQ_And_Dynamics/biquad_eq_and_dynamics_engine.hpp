/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Biquad EQ & Dynamics Engine (C++20 Header)
 */

#ifndef PRA_BIQUAD_EQ_AND_DYNAMICS_ENGINE_HPP
#define PRA_BIQUAD_EQ_AND_DYNAMICS_ENGINE_HPP

#include "biquad_eq_and_dynamics_kernel.h"

#include <array>
#include <cstdint>
#include <span>
#include <vector>

namespace pra::sound::dsp {

struct MasteringTelemetry {
    double integratedLufs;
    double lastGainReductionDb;
    double peakLeftLinear;
    double peakRightLinear;
};

class BiquadEqAndDynamicsEngine {
public:
    explicit BiquadEqAndDynamicsEngine(double sampleRateHz = 48000.0);

    void setEqBand(std::uint32_t bandIndex, double gainDb, double q = 1.41421356237);
    void applyPresetFlat();
    void applyPresetWarmHall();
    void applyPresetClarityVoice();
    void configureDynamics(const pra_dynamics_config_t& cfg);

    void processStereoBlock(std::span<float> left, std::span<float> right);

    [[nodiscard]] std::vector<pra_bode_point_t>
    sampleBodeSweep(double fMinHz, double fMaxHz, std::size_t points) const;

    [[nodiscard]] MasteringTelemetry telemetry() const noexcept;
    void resetState();

private:
    double sampleRateHz_;
    pra_eq10_bank_t eqBank_;
    pra_dynamics_compressor_t compressor_;
    pra_dc_blocker_t dcLeft_;
    pra_dc_blocker_t dcRight_;
    pra_lufs_meter_t lufsMeter_;
    double peakLeft_;
    double peakRight_;
};

} // namespace pra::sound::dsp

#endif // PRA_BIQUAD_EQ_AND_DYNAMICS_ENGINE_HPP
