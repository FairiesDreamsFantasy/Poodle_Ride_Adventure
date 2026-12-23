/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_TEA_ROOM_CLEARANCE_HPP
#define PRA_PDL_TEA_ROOM_CLEARANCE_HPP

#include "tea_room_clearance.h"
#include <vector>

namespace pra::poodles::navigation {

class TeaRoomNavigator final {
public:
    TeaRoomNavigator(PraPdlTeaDoorway east_door, PraPdlTeaDoorway south_door, std::vector<PraPdlTeaTable> tables);

    [[nodiscard]] bool ValidateLayout(double poodle_radius_ft = 4.0) const noexcept;
    [[nodiscard]] PraPdlTeaDoor ProbeDoor(double px_ft, double py_ft, double radius_ft) const noexcept;
    [[nodiscard]] double MinTableClearance(double px_ft, double py_ft, double radius_ft) const noexcept;

private:
    PraPdlTeaDoorway east_door_{};
    PraPdlTeaDoorway south_door_{};
    std::vector<PraPdlTeaTable> tables_;
};

} // namespace pra::poodles::navigation

#endif /* PRA_PDL_TEA_ROOM_CLEARANCE_HPP */
