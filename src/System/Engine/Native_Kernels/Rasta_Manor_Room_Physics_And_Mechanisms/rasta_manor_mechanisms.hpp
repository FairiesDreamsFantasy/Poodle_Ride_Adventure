/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file rasta_manor_mechanisms.hpp
 * @brief C++20 controllers for Dishwasher Room hydraulics, Northeast Lobby
 *        Elevator kinematics, and Tea Room architectural audits.
 */

#ifndef PRA_ENGINE_RASTA_MANOR_MECHANISMS_HPP
#define PRA_ENGINE_RASTA_MANOR_MECHANISMS_HPP

#include <cstdint>
#include <string_view>
#include <vector>
#include "rasta_manor_mechanisms.h"

namespace pra::engine::manor {

class DishwasherRoomController {
public:
    explicit DishwasherRoomController(std::uint32_t bay_count = 4u) noexcept;
    void set_hot_water_valve(bool on) noexcept;
    bool is_valve_on() const noexcept { return room_.hot_water_valve_on != 0; }
    std::string_view valve_label() const noexcept;
    const PraDishwasherRoom &state() const noexcept { return room_; }

private:
    PraDishwasherRoom room_{};
};

class LobbyElevatorController {
public:
    LobbyElevatorController(std::int32_t min_floor = -1, std::int32_t max_floor = 3, double floor_height_ft = 14.0) noexcept;
    bool call_floor(std::int32_t floor) noexcept;
    void step(double dt_sec) noexcept;
    const PraLobbyElevator &state() const noexcept { return elev_; }

private:
    PraLobbyElevator elev_{};
};

class TeaRoomGeometryAuditor {
public:
    static PraTeaRoomAudit audit(double east_door_ft,
                                 double south_door_ft,
                                 const std::vector<PraTeaRoomTable> &tables) noexcept;
};

} // namespace pra::engine::manor

#endif /* PRA_ENGINE_RASTA_MANOR_MECHANISMS_HPP */
