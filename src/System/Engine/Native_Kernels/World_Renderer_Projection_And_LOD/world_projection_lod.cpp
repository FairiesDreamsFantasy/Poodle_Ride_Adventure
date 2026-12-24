/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file world_projection_lod.cpp
 * @brief C++20 implementation for camera projection, viewport geometry, and LOD sorting.
 */

#include "world_projection_lod.hpp"

namespace pra::engine::render {

CameraProjector::CameraProjector(const PraCameraState &state) noexcept
    : cam_(state) {}

PraProjectedPoint CameraProjector::project(double wx, double wy, double wz) const noexcept {
    PraProjectedPoint out{};
    pra_proj_world_to_screen(&cam_, wx, wy, wz, &out);
    return out;
}

bool CameraProjector::is_sphere_visible(double wx, double wy, double wz, double radius_ft) const noexcept {
    return pra_proj_sphere_in_frustum(&cam_, wx, wy, wz, radius_ft) != 0;
}

LodTier CameraProjector::evaluate_lod(double distance_ft, const PraLodConfig &cfg) const noexcept {
    return static_cast<LodTier>(pra_proj_compute_lod_tier(distance_ft, &cfg));
}

PraViewportLayout CameraProjector::solve_layout(ViewMode mode,
                                                double screen_w_px,
                                                double screen_h_px,
                                                double hud_height_px,
                                                bool touch_deck_visible) noexcept {
    PraViewportLayout layout{};
    pra_proj_compute_viewport_layout(
        static_cast<std::int32_t>(mode),
        screen_w_px,
        screen_h_px,
        hud_height_px,
        touch_deck_visible ? 1 : 0,
        &layout
    );
    return layout;
}

double CameraProjector::compute_safe_dpr(double device_dpr,
                                         double canvas_w_px,
                                         double canvas_h_px,
                                         double max_megapixels) noexcept {
    return pra_proj_compute_pixel_ratio_budget(device_dpr, canvas_w_px, canvas_h_px, max_megapixels);
}

void PaintersRenderQueue::submit(std::uint32_t entity_id,
                                 double depth_ft,
                                 std::int32_t layer_bias,
                                 LodTier lod) {
    if (lod == LodTier::Culled) {
        return;
    }
    items_.push_back(PraDepthDrawItem{
        entity_id,
        depth_ft,
        layer_bias,
        static_cast<std::uint8_t>(lod)
    });
}

void PaintersRenderQueue::sort() noexcept {
    if (!items_.empty()) {
        pra_proj_sort_painters_order(items_.data(), items_.size());
    }
}

} // namespace pra::engine::render
