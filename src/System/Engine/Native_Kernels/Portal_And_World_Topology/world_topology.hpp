/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — World Topology, Portals & Story Book State Kernel (C++20 Header)
 */
#pragma once

#include <cstdint>

namespace pra::engine::topology {

inline constexpr int kStartingLevel = 0;
inline constexpr double kSkyRampWidthFt = 19.5;
inline constexpr int kStorybookNightStartHour = 16;
inline constexpr int kStorybookNightEndHour = 3;
inline constexpr int kDymondDaisyId = 2;

enum class WorldArea : int {
    RastaManorFoyer = 0,
    PorterManorFoyer = 1,
    TeaRoom = 2,
    DishwasherRoom = 3,
    RuggedPlayField = 4,
    SimulatedGarden = 5,
    WandasWarpHouse = 6,
    StorybookDecisionZone = 7,
    StorybookCourse = 8,
    PixelGardenGallop = 9
};

enum class ElevatorPhase : int { IdleClosed = 0, Opening = 1, Open = 2, Closing = 3, Moving = 4 };
enum class StorybookTheme : int { White = 0, Cream = 1, Night = 2 };

struct TarcistZone {
    double centerXFt = 0.0;
    double centerYFt = 0.0;
    double widthFt = kSkyRampWidthFt;
    double depthFt = 10.0;

    [[nodiscard]] bool isValid() const noexcept;
    [[nodiscard]] bool contains(double xFt, double yFt) const noexcept;
};

[[nodiscard]] bool isStorybookNightHour(int hour24) noexcept;
[[nodiscard]] StorybookTheme resolveStorybookTheme(int hour24, StorybookTheme userDayTheme) noexcept;

class PortalSession {
public:
    explicit PortalSession(int initialPoodleId) noexcept;

    void transitionArea(WorldArea target) noexcept;
    [[nodiscard]] bool isAtStartingLevel0() const noexcept;
    [[nodiscard]] int activePoodleId() const noexcept { return activePoodleId_; }
    [[nodiscard]] WorldArea currentArea() const noexcept { return currentArea_; }
    [[nodiscard]] bool hotWaterValveOn() const noexcept { return hotWaterValveOn_; }

private:
    int currentLevel_ = kStartingLevel;
    WorldArea currentArea_ = WorldArea::RastaManorFoyer;
    int activePoodleId_ = 0;
    int savedPriorPoodleId_ = -1;
    bool autoSwitchedForStorybook_ = false;
    bool hotWaterValveOn_ = true;
};

class LobbyElevator {
public:
    LobbyElevator(int startFloor, int minFloor, int maxFloor) noexcept;

    bool requestFloor(int targetFloor) noexcept;
    void step(double dtSec) noexcept;

    [[nodiscard]] int currentFloor() const noexcept { return currentFloor_; }
    [[nodiscard]] ElevatorPhase phase() const noexcept { return phase_; }
    [[nodiscard]] double doorOpenRatio() const noexcept { return doorOpenRatio_; }
    [[nodiscard]] bool beepTriggered() const noexcept { return beepTriggered_; }
    [[nodiscard]] bool humActive() const noexcept { return humActive_; }

private:
    int currentFloor_ = 0;
    int targetFloor_ = 0;
    int minFloor_ = 0;
    int maxFloor_ = 3;
    ElevatorPhase phase_ = ElevatorPhase::IdleClosed;
    double doorOpenRatio_ = 0.0;
    double floorProgress_ = 0.0;
    double phaseTimerSec_ = 0.0;
    bool beepTriggered_ = false;
    bool humActive_ = false;
};

} // namespace pra::engine::topology
