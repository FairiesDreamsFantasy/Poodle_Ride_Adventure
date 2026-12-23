// SPDX-License-Identifier: GPL-3.0-or-later
#ifndef PRA_AI_ANIMAL_POODLE_BEHAVIOR_HPP
#define PRA_AI_ANIMAL_POODLE_BEHAVIOR_HPP

#include <cstdint>
#include <optional>
#include <utility>

namespace pra::ai::animal_behavior {

enum class PoodleId : std::uint8_t {
    Abigay = 0,
    AnninneAmelia = 1,
    Dymond = 2,
    Abigail = 3,
    ClassicWhiteA = 4,
    ClassicWhiteAA = 5,
    OlgaOlivia = 6,
    Priscilla = 7
};

enum class Lineage : std::uint8_t {
    Crafted = 0,
    Classic = 1,
    Babylonian = 2
};

enum class NoseStandard : std::uint8_t {
    WarmDryStdA = 0,
    ColdWetStdC = 1
};

enum class GaitAction : std::uint8_t {
    Idle = 0,
    NyhabinghiVerySlow = 1,
    NyhabinghiSlow = 2,
    Trot = 3,
    Gallop123 = 4,
    StandingJump = 5,
    RunningJump = 6,
    BabylonianJerky = 7
};

struct PoodleSpec {
    PoodleId id{PoodleId::Abigay};
    Lineage lineage{Lineage::Crafted};
    NoseStandard nose{NoseStandard::WarmDryStdA};
    double bark_base_gain{0.5125};
    double petting_gain{1.040};
    double gallop_period_ms{400.0};
    double echo_early_ms{150.0};
    double echo_late_ms{300.0};
    double tail_angle_deg{35.0};
    bool uses_crafted_gallop{true};
    bool uses_crafted_jump{true};
    bool defaults_to_bow_bark{true};
};

struct BehaviorInput {
    PoodleId poodle_id{PoodleId::Abigay};
    double speed_fps{0.0};
    double stamina_0_to_1{1.0};
    bool jump_requested{false};
    bool collar_grasped{false};
    bool being_petted{false};
    double base_y_px{0.0};
    double poodle_y_offset{0.0};
    double rider_y_offset{0.0};
    std::uint32_t tick_index{0};
};

struct BehaviorDecision {
    GaitAction gait{GaitAction::Idle};
    double active_period_ms{0.0};
    double head_y_px{0.0};
    double torso_y_px{0.0};
    double tail_angle_deg{35.0};
    double petting_audio_gain{0.0};
    double chaotic_jitter_px{0.0};
    bool allow_crafted_jump_synth{false};
    bool allow_elegant_gallop_synth{false};
};

[[nodiscard]] constexpr bool is_babylonian(PoodleId id) noexcept {
    return id == PoodleId::OlgaOlivia || id == PoodleId::Priscilla;
}

[[nodiscard]] std::optional<PoodleSpec> lookup_spec(PoodleId id) noexcept;
[[nodiscard]] double head_y_stable(double base_y_px, double poodle_y_offset, double rider_y_offset) noexcept;
[[nodiscard]] std::pair<double, std::uint32_t> gallop_beat_phase(double elapsed_ms, double period_ms) noexcept;
[[nodiscard]] BehaviorDecision decide_behavior(const BehaviorInput& in) noexcept;

} // namespace pra::ai::animal_behavior

#endif // PRA_AI_ANIMAL_POODLE_BEHAVIOR_HPP
