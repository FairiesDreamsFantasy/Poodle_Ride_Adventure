// SPDX-License-Identifier: GPL-3.0-or-later
#include "animal_poodle_behavior.hpp"

#include <algorithm>
#include <cmath>

namespace pra::ai::animal_behavior {

namespace {
[[nodiscard]] double babylonian_jitter(std::uint32_t tick) noexcept {
    std::uint32_t x = tick * 2654435761u ^ 0x9E3779B9u;
    x ^= x >> 16;
    const int centered = static_cast<int>(x & 15u) - 7;
    return static_cast<double>(centered) * 0.85;
}
} // namespace

std::optional<PoodleSpec> lookup_spec(PoodleId id) noexcept {
    switch (id) {
        case PoodleId::Abigay:
            return PoodleSpec{id, Lineage::Crafted, NoseStandard::WarmDryStdA, 0.5125, 1.040, 400.0, 150.0, 300.0, 35.0, true, true, true};
        case PoodleId::AnninneAmelia:
            return PoodleSpec{id, Lineage::Crafted, NoseStandard::WarmDryStdA, 0.5000, 1.040, 400.0, 120.0, 250.0, 45.0, true, true, true};
        case PoodleId::Dymond:
            return PoodleSpec{id, Lineage::Crafted, NoseStandard::WarmDryStdA, 0.5000, 1.040, 400.0, 150.0, 300.0, 38.0, true, true, true};
        case PoodleId::Abigail:
            return PoodleSpec{id, Lineage::Crafted, NoseStandard::WarmDryStdA, 0.5000, 1.050, 300.0, 150.0, 300.0, 36.0, true, true, true};
        case PoodleId::ClassicWhiteA:
            return PoodleSpec{id, Lineage::Classic, NoseStandard::WarmDryStdA, 0.5000, 1.000, 400.0, 150.0, 300.0, 30.0, true, true, false};
        case PoodleId::ClassicWhiteAA:
            return PoodleSpec{id, Lineage::Classic, NoseStandard::WarmDryStdA, 0.5000, 1.000, 300.0, 150.0, 300.0, 30.0, true, true, false};
        case PoodleId::OlgaOlivia:
        case PoodleId::Priscilla:
            return PoodleSpec{id, Lineage::Babylonian, NoseStandard::ColdWetStdC, 0.3500, 0.800, 0.0, 0.0, 0.0, 12.0, false, false, false};
    }
    return std::nullopt;
}

double head_y_stable(double base_y_px, double poodle_y_offset, double rider_y_offset) noexcept {
    (void)rider_y_offset;
    const double by = std::isfinite(base_y_px) ? base_y_px : 0.0;
    const double py = std::isfinite(poodle_y_offset) ? poodle_y_offset : 0.0;
    return by + py;
}

std::pair<double, std::uint32_t> gallop_beat_phase(double elapsed_ms, double period_ms) noexcept {
    if (!std::isfinite(elapsed_ms) || !std::isfinite(period_ms) || period_ms <= 0.0) {
        return {0.0, 0u};
    }
    const double cycle = period_ms * 3.0;
    double t = std::fmod(elapsed_ms, cycle);
    if (t < 0.0) t += cycle;
    const auto beat = std::min(3u, static_cast<std::uint32_t>(std::floor(t / period_ms)) + 1u);
    return {t / cycle, beat};
}

BehaviorDecision decide_behavior(const BehaviorInput& in) noexcept {
    BehaviorDecision out{};
    const auto spec_opt = lookup_spec(in.poodle_id);
    if (!spec_opt.has_value()) return out;
    const PoodleSpec& spec = *spec_opt;

    const double speed = (std::isfinite(in.speed_fps) && in.speed_fps > 0.0) ? in.speed_fps : 0.0;
    const double base_y = std::isfinite(in.base_y_px) ? in.base_y_px : 0.0;
    const double poodle_y = std::isfinite(in.poodle_y_offset) ? in.poodle_y_offset : 0.0;
    const double rider_y = std::isfinite(in.rider_y_offset) ? in.rider_y_offset : 0.0;

    out.tail_angle_deg = spec.tail_angle_deg;
    out.petting_audio_gain = in.being_petted ? spec.petting_gain : 0.0;

    if (spec.lineage == Lineage::Babylonian) {
        out.gait = speed > 0.1 ? GaitAction::BabylonianJerky : GaitAction::Idle;
        out.chaotic_jitter_px = speed > 0.1 ? babylonian_jitter(in.tick_index) : 0.0;
        out.head_y_px = base_y + poodle_y + out.chaotic_jitter_px;
        out.torso_y_px = base_y + poodle_y + rider_y * 0.5;
        out.allow_crafted_jump_synth = false;
        out.allow_elegant_gallop_synth = false;
        return out;
    }

    out.head_y_px = head_y_stable(base_y, poodle_y, rider_y);
    out.torso_y_px = base_y + poodle_y + (in.collar_grasped ? rider_y * 0.35 : rider_y * 0.20);
    out.allow_crafted_jump_synth = spec.uses_crafted_jump;
    out.allow_elegant_gallop_synth = spec.uses_crafted_gallop;

    if (in.jump_requested && spec.uses_crafted_jump) {
        out.gait = speed >= 8.0 ? GaitAction::RunningJump : GaitAction::StandingJump;
        out.active_period_ms = spec.gallop_period_ms;
        return out;
    }

    if (speed < 0.25) {
        out.gait = GaitAction::Idle;
    } else if (speed < 2.2) {
        out.gait = GaitAction::NyhabinghiVerySlow;
        out.active_period_ms = 920.0;
    } else if (speed < 4.8) {
        out.gait = GaitAction::NyhabinghiSlow;
        out.active_period_ms = 680.0;
    } else if (speed < 9.5 || in.stamina_0_to_1 < 0.12) {
        out.gait = GaitAction::Trot;
        out.active_period_ms = 480.0;
    } else {
        out.gait = GaitAction::Gallop123;
        out.active_period_ms = spec.gallop_period_ms;
    }
    return out;
}

} // namespace pra::ai::animal_behavior
