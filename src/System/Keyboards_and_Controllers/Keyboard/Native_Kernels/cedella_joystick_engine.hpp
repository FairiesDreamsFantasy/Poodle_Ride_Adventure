/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Cedella Emulated Joystick Engine (C++20 Header)
 */

#ifndef PRA_CEDELLA_JOYSTICK_ENGINE_HPP
#define PRA_CEDELLA_JOYSTICK_ENGINE_HPP

#include <array>
#include <cstdint>
#include <string_view>

namespace pra::input::keyboard {

constexpr double kCedellaSmoothRotDegPerSec = 180.0;
constexpr double kArrowSnapStepDeg = 45.0;
constexpr double kSectorWidthDeg = 45.0;
constexpr double kSectorHysteresisDeg = 4.0;

enum class CompassSector : std::uint8_t {
    North = 0,
    Northeast = 1,
    East = 2,
    Southeast = 3,
    South = 4,
    Southwest = 5,
    West = 6,
    Northwest = 7
};

enum class UiNavDirection : std::uint8_t {
    None = 0,
    Up = 1,
    Down = 2,
    Left = 3,
    Right = 4
};

struct CedellaFrameResult {
    double headingDeg{0.0};
    double deltaX{0.0};
    double deltaY{0.0};
    bool nonSnappingActive{false};
    bool shouldAnnounce{false};
    CompassSector announcedSector{CompassSector::North};
    UiNavDirection uiNav{UiNavDirection::None};
    std::uint8_t gaitTier{2};
};

class CedellaJoystickEngine {
public:
    explicit CedellaJoystickEngine(double initialHeadingDeg = 0.0) noexcept;

    static double wrapAngleDeg(double deg) noexcept;
    static CompassSector sectorForHeading(double deg) noexcept;
    static std::string_view sectorName(CompassSector sector) noexcept;

    void setUiMode(bool uiModeActive) noexcept;
    void adjustGaitTier(int delta) noexcept;
    [[nodiscard]] double headingDeg() const noexcept;
    [[nodiscard]] std::uint8_t gaitTier() const noexcept;

    CedellaFrameResult update(std::uint32_t keyMask, double dtSec, double baseSpeedFps) noexcept;

private:
    static double angularDistanceDeg(double aDeg, double bDeg) noexcept;

    double headingDeg_{0.0};
    CompassSector lastAnnounced_{CompassSector::North};
    std::uint32_t prevMask_{0};
    std::uint8_t gaitTier_{2};
    bool uiMode_{false};
};

} // namespace pra::input::keyboard

#endif // PRA_CEDELLA_JOYSTICK_ENGINE_HPP
