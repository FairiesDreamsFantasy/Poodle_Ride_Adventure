/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_MASTER_BOOT_VALIDATOR_HPP
#define PRA_PDL_MASTER_BOOT_VALIDATOR_HPP

#include "master_boot_validator.h"

namespace pra::poodles::boot {

class ScientificBootValidator final {
public:
    [[nodiscard]] static bool IsNightWellnessHour(uint32_t hour_24) noexcept;
    [[nodiscard]] static PraPdlBootVerdict Validate(const PraPdlBootProbe &probe) noexcept;
};

} // namespace pra::poodles::boot

#endif /* PRA_PDL_MASTER_BOOT_VALIDATOR_HPP */
