// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — UI Play Area & Mobile Portrait AI (C++20 Implementation)

#include "mobile_portrait.hpp"

#include <algorithm>

namespace pra::ai::portrait {

ViewportClass MobilePortraitLayoutEngine::classify(double viewport_w, double viewport_h) noexcept {
    if (viewport_w >= viewport_h) {
        return ViewportClass::Landscape;
    }
    return viewport_w >= kTabletMinWidthPx ? ViewportClass::TabletPortrait : ViewportClass::PhonePortrait;
}

bool MobilePortraitLayoutEngine::should_show_touch(bool touch_capable,
                                                   bool keyboard_connected,
                                                   bool controller_connected) noexcept {
    return touch_capable && !keyboard_connected && !controller_connected;
}

bool MobilePortraitLayoutEngine::verify_hud_above_canvas(double hud_top_y,
                                                         double hud_h,
                                                         double canvas_top_y) noexcept {
    return (hud_top_y + hud_h) <= (canvas_top_y + 1e-6);
}

PortraitLayout MobilePortraitLayoutEngine::solve(const PortraitInput& in) noexcept {
    PortraitLayout out{};
    if (in.viewport_w <= 0.0 || in.viewport_h <= 0.0) {
        return out;
    }

    const ViewportClass vc = classify(in.viewport_w, in.viewport_h);
    out.view_class = vc;
    out.speaker_grills_forbidden = true;
    out.show_touch_controls = should_show_touch(in.touch_capable, in.keyboard_connected, in.controller_connected);
    out.show_touch_commands_btn = in.touch_capable && (vc != ViewportClass::Landscape);

    const double safe_t = std::max(0.0, in.safe_top);
    const double safe_b = std::max(0.0, in.safe_bottom);
    const double usable_h = std::max(180.0, in.viewport_h - safe_t - safe_b);

    const double menu_h = in.menu_bar_collapsed ? 28.0 : (vc == ViewportClass::TabletPortrait ? 48.0 : 42.0);
    const double hud_h = (vc == ViewportClass::PhonePortrait) ? 46.0 : 54.0;

    double deck_h = 0.0;
    if (out.show_touch_controls && vc != ViewportClass::Landscape) {
        if (in.touch_deck_expanded) {
            deck_h = (vc == ViewportClass::TabletPortrait) ? 220.0 : 186.0;
        } else {
            deck_h = (vc == ViewportClass::TabletPortrait) ? 148.0 : 128.0;
        }
    }

    double remaining_h = usable_h - menu_h - hud_h - deck_h;
    if (remaining_h < 120.0) {
        deck_h = std::max(0.0, deck_h - (120.0 - remaining_h));
        remaining_h = usable_h - menu_h - hud_h - deck_h;
    }

    out.menu_bar_h = menu_h;
    out.hud_top_y = safe_t + menu_h;
    out.hud_h = hud_h;
    out.canvas_top_y = out.hud_top_y + hud_h;

    if (vc == ViewportClass::Landscape || in.portrait_mode == PortraitScreenMode::FullVertical) {
        out.canvas_w = in.viewport_w;
        out.canvas_h = remaining_h;
    } else {
        double target_w = in.viewport_w - (vc == ViewportClass::TabletPortrait ? 24.0 : 12.0);
        double target_h = target_w * 0.68;
        if (target_h > remaining_h) {
            target_h = remaining_h;
            target_w = std::clamp(target_h / 0.68, 220.0, in.viewport_w);
        }
        out.canvas_w = target_w;
        out.canvas_h = target_h;
    }

    out.touch_deck_h = deck_h;
    out.touch_deck_top_y = in.viewport_h - safe_b - deck_h;
    out.hud_above_canvas_valid = verify_hud_above_canvas(out.hud_top_y, out.hud_h, out.canvas_top_y);
    out.fits_without_scroll = (safe_t + menu_h + hud_h + out.canvas_h + deck_h + safe_b) <= (in.viewport_h + 1e-3);
    return out;
}

} // namespace pra::ai::portrait
