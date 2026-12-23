/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Acoustic Waveguide & 2D FDTD Modal Engine (C++20 Header)
 */

#ifndef PRA_ACOUSTIC_WAVEGUIDE_AND_MODAL_ENGINE_HPP
#define PRA_ACOUSTIC_WAVEGUIDE_AND_MODAL_ENGINE_HPP

#include "acoustic_waveguide_and_modal_kernel.h"

#include <array>
#include <cstdint>
#include <span>

namespace pra::sound::waveguide {

class AcousticWaveguideAndModalEngine {
public:
    explicit AcousticWaveguideAndModalEngine(double sampleRateHz = 48000.0);

    void pluckString(double freqHz, double amplitude, double pickPos,
                     double damping, double brightness, std::uint32_t seed);
    void renderString(std::span<float> output);

    void configureTube(std::span<const double> crossSectionAreas,
                       double lipReflection, double glottisReflection);
    void processTube(std::span<const float> excitation, std::span<float> output);

    void configureMembrane(double waveSpeedMps, double gridSpacingM, double dampingSigma);
    void strikeMembrane(std::uint32_t gx, std::uint32_t gy, double amplitude, double radiusCells);
    void renderMembrane(std::uint32_t listenX, std::uint32_t listenY, std::span<float> output);

    [[nodiscard]] bool isMembraneCflStable() const noexcept {
        return pra_fdtd_is_cfl_stable(membrane_.courant_lambda) != 0;
    }

private:
    double sampleRateHz_;
    pra_wg_string_t string_;
    pra_kl_tube_t tube_;
    pra_fdtd_membrane_t membrane_;
};

} // namespace pra::sound::waveguide

#endif // PRA_ACOUSTIC_WAVEGUIDE_AND_MODAL_ENGINE_HPP
