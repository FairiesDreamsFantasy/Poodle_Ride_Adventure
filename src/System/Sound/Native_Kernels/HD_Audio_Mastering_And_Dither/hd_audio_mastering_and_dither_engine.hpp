/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — HD Audio Mastering & Dither Engine (C++20 Header)
 */

#ifndef PRA_HD_AUDIO_MASTERING_AND_DITHER_ENGINE_HPP
#define PRA_HD_AUDIO_MASTERING_AND_DITHER_ENGINE_HPP

#include "hd_audio_mastering_and_dither_kernel.h"

#include <cstdint>
#include <span>
#include <vector>

namespace pra::sound::hd {

struct HdMasterSummary {
    double maxTruePeakDbtp;
    pra_stereo_report_t stereoReport;
};

class HdAudioMasteringEngine {
public:
    explicit HdAudioMasteringEngine(double sampleRateHz = 48000.0,
                                    double stereoWidth = 1.0,
                                    double bassMonoHz = 110.0,
                                    std::uint32_t seed = 0x243F6A88u);

    void configureImaging(double stereoWidth, double bassMonoHz);
    void processAndMeter(std::span<float> left, std::span<float> right);

    [[nodiscard]] std::vector<std::int16_t>
    exportInterleavedPcm16(std::span<const float> left,
                           std::span<const float> right,
                           bool noiseShaping = true);

    [[nodiscard]] HdMasterSummary summary() const noexcept;
    void resetMeters();

private:
    double sampleRateHz_;
    pra_ms_imager_t imager_;
    pra_true_peak_meter_t tpLeft_;
    pra_true_peak_meter_t tpRight_;
    pra_stereo_meter_t stereoMeter_;
    pra_dither_channel_t ditherLeft_;
    pra_dither_channel_t ditherRight_;
};

} // namespace pra::sound::hd

#endif // PRA_HD_AUDIO_MASTERING_AND_DITHER_ENGINE_HPP
