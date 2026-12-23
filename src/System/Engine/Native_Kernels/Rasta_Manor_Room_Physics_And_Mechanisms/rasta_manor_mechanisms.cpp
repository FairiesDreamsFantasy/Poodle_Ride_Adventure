/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file rasta_manor_mechanisms.cpp
 * @brief C++20 wrapper for Rasta-Manor architectural mechanisms.
 */

#include "rasta_manor_mechanisms.hpp"
#include <algorithm>

namespace pra::engine::manor {

DishwasherRoomController::DishwasherRoomController(std::uint32_t bay_count) noexcept {
    pra_manor_dishwasher_init(&room_, std::clamp(bay_count, 1u, static_cast<std::uint32_t>(PRA_DISHWASHER_MAX_UNITS)));
}

void DishwasherRoomController::set_hot_water_valve(bool on) noexcept {
    pra_manor_dishwasher_set_valve(&room_, on ? 1 : 0);
}

std::string_view DishwasherRoomController::valve_label() const noexcept {
    return pra_manor_dishwasher_valve_label(&room_);
}

LobbyElevatorController::LobbyElevatorController(std::int32_t min_floor,
                                                 std::int32_t max_floor,
                                                 double floor_height_ft) noexcept {
    pra_manor_elevator_init(&elev_, min_floor, max_floor, floor_height_ft);
}

bool LobbyElevatorController::call_floor(std::int32_t floor) noexcept {
    return pra_manor_elevator_call_floor(&elev_, floor) == PRA_MANOR_ERR_OK;
}

void LobbyElevatorController::step(double dt_sec) noexcept {
    pra_manor_elevator_step(&elev_, dt_sec);
}

PraTeaRoomAudit TeaRoomGeometryAuditor::audit(double east_door_ft,
                                              double south_door_ft,
                                              const std::vector<PraTeaRoomTable> &tables) noexcept {
    PraTeaRoomAudit out{};
    pra_manor_audit_tea_room(
        east_door_ft,
        south_door_ft,
        tables.empty() ? nullptr : tables.data(),
        tables.size(),
        &out
    );
    return out;
}

} // namespace pra::engine::manor
