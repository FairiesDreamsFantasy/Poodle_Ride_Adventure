// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — UI Play Area & Mobile Portrait AI (C++20 Header)

#ifndef PRA_AI_PORTRAIT_HPP
#define PRA_AI_PORTRAIT_HPP

#include <cstdint>

namespace pra::ai::portrait {

enum class ViewportClass : std::uint8_t {
    Landscape = 0,
    PhonePortrait = 1,
    TabletPortrait = 2
};

enum class PortraitScreenMode : std::uint8_t {
    RetroUpperLandscape = 0,
    FullVertical = 1
};

struct PortraitInput {
    double viewport_w{1024.0};
    double viewport_h{768.0};
    double safe_top{0.0};
    double safe_bottom{0.0};
    PortraitScreenMode portrait_mode{PortraitScreenMode::RetroUpperLandscape};
    bool menu_bar_collapsed{false};
    bool touch_deck_expanded{false};
    bool keyboard_connected{false};
    bool controller_connected{false};
    bool touch_capable{false};
};

struct PortraitLayout {
    ViewportClass view_class{ViewportClass::Landscape};
    double menu_bar_h{0.0};
    double hud_top_y{0.0};
    double hud_h{0.0};
    double canvas_top_y{0.0};
    double canvas_w{0.0};
    double canvas_h{0.0};
    double touch_deck_top_y{0.0};
    double touch_deck_h{0.0};
    bool show_touch_controls{false};
    bool show_touch_commands_btn{false};
    bool speaker_grills_forbidden{true};
    bool hud_above_canvas_valid{false};
    bool fits_without_scroll{false};
};

class MobilePortraitLayoutEngine {
public:
    static constexpr double kTabletMinWidthPx = 600.0;
    static constexpr double kTouchMinTargetPx = 44.0;

    [[nodiscard]] static ViewportClass classify(double viewport_w, double viewport_h) noexcept;
    [[nodiscard]] static bool should_show_touch(bool touch_capable,
                                                bool keyboard_connected,
                                                bool controller_connected) noexcept;
    [[nodiscard]] static bool verify_hud_above_canvas(double hud_top_y,
                                                      double hud_h,
                                                      double canvas_top_y) noexcept;
    [[nodiscard]] static PortraitLayout solve(const PortraitInput& input) noexcept;
};

} // namespace pra::ai::portrait

#endif // PRA_AI_PORTRAIT_HPP
