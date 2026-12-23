/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Surface Impact Acoustics Engine (C++20 Implementation)
 */

#include "surface_impact_acoustics_engine.hpp"

#include <algorithm>
#include <cmath>

namespace pra::sound::acoustics {

namespace {

constexpr double clampValue(double value, double lo, double hi) noexcept {
    if (!std::isfinite(value)) return lo;
    return std::clamp(value, lo, hi);
}

constexpr double lerpValue(double a, double b, double t) noexcept {
    return a + (b - a) * t;
}

} // namespace

SurfaceImpactAcousticsEngine::SurfaceImpactAcousticsEngine(double sampleRateHz,
                                                           std::uint32_t seed)
    : sampleRateHz_(clampValue(sampleRateHz, 8000.0, 192000.0)),
      synthState_{} {
    pra_sia_synth_init(&synthState_, sampleRateHz_, seed);
}

SurfaceAcousticSummary
SurfaceImpactAcousticsEngine::inspectSurface(pra_sia_surface_id_t id) const {
    const pra_sia_material_props_t* mat = pra_sia_get_material(id);
    const double cLong = pra_sia_longitudinal_speed(mat);
    const double zRayl = pra_sia_acoustic_impedance(mat);
    const double trans = pra_sia_impedance_transmission(PRA_SIA_HOOF_IMPEDANCE_SI, zRayl);
    const double brightness = clampValue(
        (std::log10(std::max(mat->youngs_modulus_pa, 1.0e5) / 1.0e6) / 5.5) *
            (1.0 - 0.65 * mat->absorption_1khz),
        0.02,
        1.0);

    return SurfaceAcousticSummary{
        .id = mat->id,
        .name = std::string_view(mat->name),
        .longitudinalSpeedMps = cLong,
        .acousticImpedanceRayl = zRayl,
        .hoofTransmissionCoeff = trans,
        .brightnessIndex = brightness,
        .isIndoor = (mat->flags & PRA_SURF_FLAG_INDOOR) != 0u,
        .isOutdoor = (mat->flags & PRA_SURF_FLAG_OUTDOOR) != 0u,
        .isGranular = (mat->flags & PRA_SURF_FLAG_GRANULAR) != 0u,
        .isLowFriction = (mat->flags & PRA_SURF_FLAG_LOW_FRICTION) != 0u,
    };
}

std::array<SurfaceAcousticSummary, PRA_SIA_SURFACE_COUNT>
SurfaceImpactAcousticsEngine::buildCatalogSummaries() const {
    std::array<SurfaceAcousticSummary, PRA_SIA_SURFACE_COUNT> catalog{};
    for (std::uint32_t i = 0; i < PRA_SIA_SURFACE_COUNT; ++i) {
        catalog[i] = inspectSurface(static_cast<pra_sia_surface_id_t>(i));
    }
    return catalog;
}

bool SurfaceImpactAcousticsEngine::solveLanding(const pra_sia_impact_event_t& evt,
                                                pra_sia_landing_plan_t& outPlan) const {
    return pra_sia_solve_landing(&evt, &outPlan) == 0 && outPlan.valid != 0u;
}

bool SurfaceImpactAcousticsEngine::solveBlendedBoundaryLanding(
    const BlendedImpactConfig& cfg,
    pra_sia_landing_plan_t& outPlan) const {
    const double w = clampValue(cfg.secondaryBlendWeight, 0.0, 1.0);
    pra_sia_impact_event_t evtA{
        .surface_id = cfg.primarySurface,
        .character_class = cfg.characterClass,
        .rider_poodle_mass_kg = cfg.massKg,
        .vertical_speed_mps = cfg.verticalSpeedMps,
        .horizontal_speed_mps = cfg.horizontalSpeedMps,
        .paw_radius_m = cfg.pawRadiusM,
        .wetness_0_to_1 = cfg.wetness,
        .deterministic_seed = cfg.seed,
    };

    pra_sia_landing_plan_t planA{};
    if (!solveLanding(evtA, planA)) {
        outPlan = planA;
        return false;
    }

    if (w <= 1.0e-4 || cfg.primarySurface == cfg.secondarySurface) {
        outPlan = planA;
        return true;
    }

    pra_sia_impact_event_t evtB = evtA;
    evtB.surface_id = cfg.secondarySurface;
    evtB.deterministic_seed = cfg.seed ^ 0x55AA55AAu;
    pra_sia_landing_plan_t planB{};
    if (!solveLanding(evtB, planB)) {
        outPlan = planA;
        return true;
    }

    outPlan = planA;
    outPlan.longitudinal_wave_speed_mps =
        lerpValue(planA.longitudinal_wave_speed_mps, planB.longitudinal_wave_speed_mps, w);
    outPlan.acoustic_impedance_rayl =
        lerpValue(planA.acoustic_impedance_rayl, planB.acoustic_impedance_rayl, w);
    outPlan.energy_transmission_coeff =
        lerpValue(planA.energy_transmission_coeff, planB.energy_transmission_coeff, w);
    outPlan.combined_effective_modulus_pa =
        lerpValue(planA.combined_effective_modulus_pa, planB.combined_effective_modulus_pa, w);

    auto blendPhase = [w](pra_sia_limb_phase_t& dst,
                          const pra_sia_limb_phase_t& a,
                          const pra_sia_limb_phase_t& b) {
        dst.onset_delay_s = lerpValue(a.onset_delay_s, b.onset_delay_s, w);
        dst.peak_force_n = lerpValue(a.peak_force_n, b.peak_force_n, w);
        dst.hertz_contact_s = lerpValue(a.hertz_contact_s, b.hertz_contact_s, w);
        dst.energy_joules = lerpValue(a.energy_joules, b.energy_joules, w);
        dst.transient_gain = lerpValue(a.transient_gain, b.transient_gain, w);
        dst.transient_cutoff_hz = lerpValue(a.transient_cutoff_hz, b.transient_cutoff_hz, w);
        for (std::uint32_t i = 0; i < PRA_SIA_MODAL_COUNT; ++i) {
            dst.modes[i].freq_hz = lerpValue(a.modes[i].freq_hz, b.modes[i].freq_hz, w);
            dst.modes[i].decay_s = lerpValue(a.modes[i].decay_s, b.modes[i].decay_s, w);
            dst.modes[i].gain = lerpValue(a.modes[i].gain, b.modes[i].gain, w);
            dst.modes[i].q_factor = lerpValue(a.modes[i].q_factor, b.modes[i].q_factor, w);
        }
    };

    blendPhase(outPlan.forelimb, planA.forelimb, planB.forelimb);
    blendPhase(outPlan.hindlimb, planA.hindlimb, planB.hindlimb);

    if (planB.skid.active != 0u && (planA.skid.active == 0u || w >= 0.5)) {
        outPlan.skid = planB.skid;
        outPlan.skid.gain *= w;
    } else if (planA.skid.active != 0u) {
        outPlan.skid.gain *= (1.0 - 0.5 * w);
    }

    if (planA.grain_count == 0u && planB.grain_count > 0u) {
        outPlan.grain_count = planB.grain_count;
        for (std::uint32_t i = 0; i < planB.grain_count; ++i) {
            outPlan.grains[i] = planB.grains[i];
            outPlan.grains[i].amplitude *= w;
        }
    }

    return true;
}

std::size_t SurfaceImpactAcousticsEngine::renderMono(const pra_sia_landing_plan_t& plan,
                                                     std::span<float> outputBuffer) {
    if (outputBuffer.empty()) return 0u;
    return pra_sia_render_landing_pcm(&synthState_, &plan, outputBuffer.data(),
                                      outputBuffer.size());
}

double SurfaceImpactAcousticsEngine::computeRmsDb(std::span<const float> pcm) const {
    if (pcm.empty()) return -120.0;
    double sumSq = 0.0;
    for (float s : pcm) {
        const double v = std::isfinite(s) ? static_cast<double>(s) : 0.0;
        sumSq += v * v;
    }
    const double rms = std::sqrt(sumSq / static_cast<double>(pcm.size()));
    if (rms <= 1.0e-6) return -120.0;
    return 20.0 * std::log10(rms);
}

} // namespace pra::sound::acoustics
