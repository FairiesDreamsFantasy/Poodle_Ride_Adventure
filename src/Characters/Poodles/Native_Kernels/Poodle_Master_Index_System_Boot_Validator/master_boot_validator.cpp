/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "master_boot_validator.hpp"

namespace pra::poodles::boot {

bool ScientificBootValidator::IsNightWellnessHour(uint32_t hour_24) noexcept {
    return pra_pdl_boot_is_night_wellness_hour(hour_24);
}

PraPdlBootVerdict ScientificBootValidator::Validate(const PraPdlBootProbe &probe) noexcept {
    return pra_pdl_boot_validate(&probe);
}

} // namespace pra::poodles::boot
