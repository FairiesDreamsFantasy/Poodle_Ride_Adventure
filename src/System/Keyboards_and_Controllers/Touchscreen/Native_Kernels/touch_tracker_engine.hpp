/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Multi-Touch Tracker Engine (C++20 Header)
 */

#ifndef PRA_TOUCH_TRACKER_ENGINE_HPP
#define PRA_TOUCH_TRACKER_ENGINE_HPP

#include <array>
#include <cstddef>
#include <cstdint>

namespace pra::input::touchscreen {

constexpr std::size_t kMaxPointers = 10;
constexpr std::size_t kMaxButtons = 16;
constexpr float kPalmRejectRadiusPx = 42.0f;
constexpr float kVelocityEmaAlpha = 0.35f;

enum class ZoneRole : std::uint8_t {
    None = 0,
    Thumbstick = 1,
    ActionButton = 2,
    DeckToggle = 3,
    PauseButton = 4
};

struct DeckButton {
    std::uint16_t actionId{0};
    ZoneRole role{ZoneRole::ActionButton};
    float x{0.0f};
    float y{0.0f};
    float width{0.0f};
    float height{0.0f};
    bool requiresExpanded{false};
};

struct ThumbstickGeometry {
    float centerX{96.0f};
    float centerY{560.0f};
    float outerRadiusPx{64.0f};
    float innerDeadzonePx{8.0f};
};

struct TouchDeckSnapshot {
    float stickX{0.0f};
    float stickY{0.0f};
    float stickMagnitude{0.0f};
    std::uint32_t activeButtonMask{0};
    std::uint8_t activeFingers{0};
    bool suppressedByHardware{false};
};

class TouchTrackerEngine {
public:
    explicit TouchTrackerEngine(ThumbstickGeometry stick) noexcept;

    void setHardwareConnected(bool connected) noexcept;
    void setDeckExpanded(bool expanded) noexcept;
    [[nodiscard]] bool isDeckExpanded() const noexcept;
    bool addButton(const DeckButton& btn) noexcept;

    bool onPointerDown(std::int32_t pointerId, float x, float y, float radiusPx, double tsMs) noexcept;
    bool onPointerMove(std::int32_t pointerId, float x, float y, float radiusPx, double tsMs) noexcept;
    bool onPointerUp(std::int32_t pointerId) noexcept;

    [[nodiscard]] TouchDeckSnapshot evaluate() const noexcept;

private:
    struct PointerSlot {
        bool active{false};
        bool palmRejected{false};
        std::int32_t pointerId{0};
        float currX{0.0f};
        float currY{0.0f};
        float velX{0.0f};
        float velY{0.0f};
        double lastTsMs{0.0};
        ZoneRole role{ZoneRole::None};
        std::uint16_t actionId{0};
    };

    int findPointer(std::int32_t pointerId) const noexcept;
    int findFreeSlot() const noexcept;
    bool hitStick(float x, float y) const noexcept;
    static bool hitRect(float x, float y, const DeckButton& r) noexcept;

    std::array<PointerSlot, kMaxPointers> slots_{};
    std::array<DeckButton, kMaxButtons> buttons_{};
    std::size_t buttonCount_{0};
    ThumbstickGeometry stick_{};
    bool deckExpanded_{false};
    bool hardwareConnected_{false};
};

} // namespace pra::input::touchscreen

#endif // PRA_TOUCH_TRACKER_ENGINE_HPP
