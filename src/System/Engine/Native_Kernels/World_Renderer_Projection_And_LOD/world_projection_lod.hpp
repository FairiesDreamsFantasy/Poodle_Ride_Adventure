/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file world_projection_lod.hpp
 * @brief C++20 frustum projector, painter's render queue, and viewport solver.
 */

#ifndef PRA_ENGINE_WORLD_PROJECTION_LOD_HPP
#define PRA_ENGINE_WORLD_PROJECTION_LOD_HPP

#include <cstdint>
#include <vector>
#include "world_projection_lod.h"

namespace pra::engine::render {

enum class ViewMode : std::int32_t {
    DesktopLandscape    = PRA_VIEW_MODE_DESKTOP_LANDSCAPE,
    PhonePortraitRetro  = PRA_VIEW_MODE_PHONE_PORTRAIT_RETRO,
    PhonePortraitFull   = PRA_VIEW_MODE_PHONE_PORTRAIT_FULL,
    TabletPortraitRetro = PRA_VIEW_MODE_TABLET_PORTRAIT_RETRO,
    TabletPortraitFull  = PRA_VIEW_MODE_TABLET_PORTRAIT_FULL
};

enum class LodTier : std::uint8_t {
    Ultra  = PRA_LOD_ULTRA,
    High   = PRA_LOD_HIGH,
    Medium = PRA_LOD_MEDIUM,
    Low    = PRA_LOD_LOW,
    Culled = PRA_LOD_CULLED
};

class CameraProjector {
public:
    explicit CameraProjector(const PraCameraState &state) noexcept;

    void set_camera(const PraCameraState &state) noexcept { cam_ = state; }
    const PraCameraState &camera() const noexcept { return cam_; }

    PraProjectedPoint project(double wx, double wy, double wz) const noexcept;
    bool is_sphere_visible(double wx, double wy, double wz, double radius_ft) const noexcept;
    LodTier evaluate_lod(double distance_ft, const PraLodConfig &cfg) const noexcept;

    static PraViewportLayout solve_layout(ViewMode mode,
                                          double screen_w_px,
                                          double screen_h_px,
                                          double hud_height_px,
                                          bool touch_deck_visible) noexcept;

    static double compute_safe_dpr(double device_dpr,
                                   double canvas_w_px,
                                   double canvas_h_px,
                                   double max_megapixels = 1.6) noexcept;

private:
    PraCameraState cam_{};
};

class PaintersRenderQueue {
public:
    void clear() noexcept { items_.clear(); }
    void submit(std::uint32_t entity_id, double depth_ft, std::int32_t layer_bias, LodTier lod);
    void sort() noexcept;
    const std::vector<PraDepthDrawItem> &items() const noexcept { return items_; }

private:
    std::vector<PraDepthDrawItem> items_{};
};

} // namespace pra::engine::render

#endif /* PRA_ENGINE_WORLD_PROJECTION_LOD_HPP */
