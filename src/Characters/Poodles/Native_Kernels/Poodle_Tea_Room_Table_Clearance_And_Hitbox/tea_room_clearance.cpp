/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "tea_room_clearance.hpp"
#include <algorithm>
#include <utility>

namespace pra::poodles::navigation {

TeaRoomNavigator::TeaRoomNavigator(
    PraPdlTeaDoorway east_door,
    PraPdlTeaDoorway south_door,
    std::vector<PraPdlTeaTable> tables
) : east_door_(east_door), south_door_(south_door), tables_(std::move(tables)) {}

bool TeaRoomNavigator::ValidateLayout(double poodle_radius_ft) const noexcept {
    if (!pra_pdl_tea_doorway_valid(&east_door_) || !pra_pdl_tea_doorway_valid(&south_door_)) {
        return false;
    }
    for (const auto &tbl : tables_) {
        if (!pra_pdl_tea_table_respects_corridor(&tbl, poodle_radius_ft)) {
            return false;
        }
    }
    return true;
}

PraPdlTeaDoor TeaRoomNavigator::ProbeDoor(double px_ft, double py_ft, double radius_ft) const noexcept {
    return pra_pdl_tea_check_door_trigger(px_ft, py_ft, radius_ft, &east_door_, &south_door_);
}

double TeaRoomNavigator::MinTableClearance(double px_ft, double py_ft, double radius_ft) const noexcept {
    double best = 999.0;
    for (const auto &tbl : tables_) {
        best = std::min(best, pra_pdl_tea_circle_aabb_clearance(px_ft, py_ft, radius_ft, &tbl));
    }
    return best;
}

} // namespace pra::poodles::navigation
