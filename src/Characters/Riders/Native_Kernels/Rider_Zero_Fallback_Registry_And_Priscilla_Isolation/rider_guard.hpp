/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_RDR_ZERO_FALLBACK_GUARD_HPP
#define PRA_RDR_ZERO_FALLBACK_GUARD_HPP

#include "rider_guard.h"
#include <string_view>

namespace pra::riders::guard {

class ZeroFallbackRiderGuard final {
public:
    static uint64_t fnv1aLower(std::string_view input) noexcept;

    static PraRdrGuardVerdict disambiguate(const char* nameOrId) noexcept;

    static bool verifyIsolation(const PraRdrGuardVerdict& verdict) noexcept;
};

} // namespace pra::riders::guard

#endif // PRA_RDR_ZERO_FALLBACK_GUARD_HPP
