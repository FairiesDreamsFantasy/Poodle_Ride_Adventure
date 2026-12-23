// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Visuals Self-Lit Character & Compositor AI (C++20 Implementation)

#include "self_lit_compositor.hpp"

#include <algorithm>
#include <cmath>

namespace pra::ai::compositor {

bool SelfLitCompositorPlanner::is_wellness_hour(std::uint32_t hour_24) noexcept {
    const std::uint32_t h = hour_24 % 24U;
    return h >= 16U || h <= 3U;
}

RgbGain SelfLitCompositorPlanner::blue_light_gains(std::uint32_t hour_24, bool wellness_enabled) noexcept {
    if (!wellness_enabled || !is_wellness_hour(hour_24)) {
        return RgbGain{1.0, 1.0, 1.0};
    }
    return RgbGain{1.0, 0.92, 0.74};
}

CompositorPassPlan SelfLitCompositorPlanner::build_plan(LightingMode mode,
                                                        std::uint32_t hour_24,
                                                        bool wellness_enabled,
                                                        bool retro_mode,
                                                        double dpr) noexcept {
    CompositorPassPlan plan{};
    plan.stage_order = { RenderStage::WorldBase, RenderStage::AmbientShading, RenderStage::SelfLitActors };

    switch (mode) {
        case LightingMode::Evening:
            plan.world_ambient_alpha = 0.24;
            plan.world_tint = {1.00, 0.86, 0.74};
            break;
        case LightingMode::Night:
            plan.world_ambient_alpha = 0.56;
            plan.world_tint = {0.62, 0.68, 0.84};
            break;
        case LightingMode::DarkRoom:
            plan.world_ambient_alpha = 0.72;
            plan.world_tint = {0.55, 0.56, 0.64};
            break;
        case LightingMode::Day:
            plan.world_ambient_alpha = 0.0;
            plan.world_tint = {1.0, 1.0, 1.0};
            break;
    }

    plan.character_brightness = kSelfLitBrightness;
    plan.character_ambient_tint = 0.0;
    plan.night_wellness_active = wellness_enabled && is_wellness_hour(hour_24);
    plan.blue_light_filter = blue_light_gains(hour_24, wellness_enabled);

    const double safe_dpr = dpr >= 1.0 ? dpr : 1.0;
    if (retro_mode) {
        const auto blk = static_cast<std::uint32_t>(std::round(2.0 * safe_dpr));
        plan.pixel_block_size = blk >= 2U ? blk : 2U;
        plan.scanline_alpha = 0.09;
    } else {
        plan.pixel_block_size = 1U;
        plan.scanline_alpha = 0.0;
    }
    return plan;
}

bool SelfLitCompositorPlanner::verify_self_lit_invariant(const CompositorPassPlan& plan) noexcept {
    return plan.stage_order[0] == RenderStage::WorldBase
        && plan.stage_order[1] == RenderStage::AmbientShading
        && plan.stage_order[2] == RenderStage::SelfLitActors
        && std::fabs(plan.character_brightness - kSelfLitBrightness) <= 1e-6
        && std::fabs(plan.character_ambient_tint) <= 1e-6;
}

std::array<double, 3> SelfLitCompositorPlanner::apply_gain(const std::array<double, 3>& rgb,
                                                           const RgbGain& gain) noexcept {
    return {
        std::clamp(rgb[0] * gain.r, 0.0, 1.0),
        std::clamp(rgb[1] * gain.g, 0.0, 1.0),
        std::clamp(rgb[2] * gain.b, 0.0, 1.0)
    };
}

} // namespace pra::ai::compositor
