// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Visuals Self-Lit Character & Compositor AI (C++20 Header)

#ifndef PRA_AI_COMP_HPP
#define PRA_AI_COMP_HPP

#include <array>
#include <cstdint>

namespace pra::ai::compositor {

enum class LightingMode : std::uint8_t {
    Day = 0,
    Evening = 1,
    Night = 2,
    DarkRoom = 3
};

enum class RenderStage : std::uint8_t {
    WorldBase = 0,
    AmbientShading = 1,
    SelfLitActors = 2
};

struct RgbGain {
    double r{1.0};
    double g{1.0};
    double b{1.0};
};

struct CompositorPassPlan {
    std::array<RenderStage, 3> stage_order{
        RenderStage::WorldBase,
        RenderStage::AmbientShading,
        RenderStage::SelfLitActors
    };
    double world_ambient_alpha{0.0};
    double character_brightness{1.0};
    double character_ambient_tint{0.0};
    RgbGain world_tint{};
    RgbGain blue_light_filter{};
    std::uint32_t pixel_block_size{1};
    double scanline_alpha{0.0};
    bool night_wellness_active{false};
};

class SelfLitCompositorPlanner {
public:
    static constexpr double kSelfLitBrightness = 1.0;

    [[nodiscard]] static bool is_wellness_hour(std::uint32_t hour_24) noexcept;
    [[nodiscard]] static RgbGain blue_light_gains(std::uint32_t hour_24, bool wellness_enabled) noexcept;
    [[nodiscard]] static CompositorPassPlan build_plan(LightingMode mode,
                                                       std::uint32_t hour_24,
                                                       bool wellness_enabled,
                                                       bool retro_mode,
                                                       double dpr = 1.0) noexcept;
    [[nodiscard]] static bool verify_self_lit_invariant(const CompositorPassPlan& plan) noexcept;
    [[nodiscard]] static std::array<double, 3> apply_gain(const std::array<double, 3>& rgb,
                                                          const RgbGain& gain) noexcept;
};

} // namespace pra::ai::compositor

#endif // PRA_AI_COMP_HPP
