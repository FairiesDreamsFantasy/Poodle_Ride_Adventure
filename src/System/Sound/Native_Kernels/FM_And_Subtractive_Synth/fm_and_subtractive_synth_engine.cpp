/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — FM & Subtractive Synth Engine (C++20 Implementation)
 */

#include "fm_and_subtractive_synth_engine.hpp"

#include <algorithm>

namespace pra::sound::synth {

namespace {

pra_fm_patch_t buildPresetPatch(FmPreset preset) {
    pra_fm_patch_t p{};
    switch (preset) {
        case FmPreset::WarmMarimbaWood:
            p.algorithm = 2u;
            p.ops[0] = { 1.0, 0.0, 0.90, 0.0, { 0.002, 0.18, 0.05, 0.14 } };
            p.ops[1] = { 4.0, 0.0, 0.35, 0.0, { 0.001, 0.045, 0.0, 0.04 } };
            p.ops[2] = { 1.0, 0.4, 0.55, 0.0, { 0.003, 0.22, 0.02, 0.16 } };
            p.ops[3] = { 2.0, -0.3, 0.22, 0.12, { 0.001, 0.08, 0.0, 0.06 } };
            break;
        case FmPreset::BrassFanfare:
            p.algorithm = 1u;
            p.ops[0] = { 1.0, 0.0, 0.92, 0.0, { 0.045, 0.20, 0.78, 0.18 } };
            p.ops[1] = { 1.0, 0.8, 0.52, 0.0, { 0.060, 0.28, 0.60, 0.16 } };
            p.ops[2] = { 2.0, -0.5, 0.32, 0.0, { 0.040, 0.25, 0.42, 0.15 } };
            p.ops[3] = { 1.0, 0.0, 0.38, 0.45, { 0.030, 0.18, 0.50, 0.14 } };
            break;
        case FmPreset::CrystallineChime:
            p.algorithm = 3u;
            p.ops[0] = { 1.0, 0.0, 0.80, 0.0, { 0.002, 0.75, 0.15, 0.90 } };
            p.ops[1] = { 2.756, 0.0, 0.48, 0.0, { 0.002, 0.52, 0.05, 0.65 } };
            p.ops[2] = { 5.404, 0.0, 0.26, 0.0, { 0.001, 0.34, 0.0, 0.40 } };
            p.ops[3] = { 1.414, 0.0, 0.30, 0.15, { 0.001, 0.22, 0.0, 0.25 } };
            break;
        case FmPreset::ElectricPianoBell:
        default:
            p.algorithm = 2u;
            p.ops[0] = { 1.0, 0.0, 0.88, 0.0, { 0.004, 0.65, 0.25, 0.42 } };
            p.ops[1] = { 14.0, 0.0, 0.18, 0.0, { 0.001, 0.09, 0.0, 0.08 } };
            p.ops[2] = { 1.0, 0.6, 0.65, 0.0, { 0.005, 0.55, 0.20, 0.38 } };
            p.ops[3] = { 1.0, -0.6, 0.36, 0.22, { 0.003, 0.35, 0.10, 0.28 } };
            break;
    }
    return p;
}

} // namespace

FmAndSubtractiveSynthEngine::FmAndSubtractiveSynthEngine(double sampleRateHz)
    : sampleRateHz_(std::clamp(sampleRateHz, 8000.0, 192000.0)),
      synth_{} {
    loadPreset(FmPreset::ElectricPianoBell);
}

void FmAndSubtractiveSynthEngine::loadPreset(FmPreset preset) {
    const pra_fm_patch_t patch = buildPresetPatch(preset);
    pra_fm_synth_init(&synth_, sampleRateHz_, &patch);
}

void FmAndSubtractiveSynthEngine::setMasterFilter(double cutoffHz, double q) {
    pra_svf_set(&synth_.master_svf, sampleRateHz_, cutoffHz, q);
}

int FmAndSubtractiveSynthEngine::noteOn(std::uint8_t midiNote, double velocity) {
    return pra_fm_synth_note_on(&synth_, midiNote, velocity);
}

void FmAndSubtractiveSynthEngine::noteOff(std::uint8_t midiNote) {
    pra_fm_synth_note_off(&synth_, midiNote);
}

void FmAndSubtractiveSynthEngine::allNotesOff() {
    for (std::uint32_t i = 0; i < PRA_SYNTH_MAX_VOICES; ++i) {
        if (synth_.voices[i].active) {
            for (std::uint32_t op = 0; op < PRA_SYNTH_FM_OPERATORS; ++op) {
                pra_adsr_gate_off(&synth_.voices[i].env[op]);
            }
        }
    }
}

void FmAndSubtractiveSynthEngine::renderMono(std::span<float> output) {
    if (output.empty()) return;
    pra_fm_synth_render(&synth_, output.data(), output.size());
}

std::uint32_t FmAndSubtractiveSynthEngine::activeVoiceCount() const noexcept {
    std::uint32_t count = 0u;
    for (std::uint32_t i = 0; i < PRA_SYNTH_MAX_VOICES; ++i) {
        if (synth_.voices[i].active) ++count;
    }
    return count;
}

} // namespace pra::sound::synth
