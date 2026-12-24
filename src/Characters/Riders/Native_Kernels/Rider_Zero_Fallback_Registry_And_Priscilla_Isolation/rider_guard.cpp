/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "rider_guard.hpp"

namespace pra::riders::guard {

uint64_t ZeroFallbackRiderGuard::fnv1aLower(std::string_view input) noexcept {
    uint64_t h = UINT64_C(14695981039346656037);
    for (char c : input) {
        unsigned char lc = (c >= 'A' && c <= 'Z')
            ? static_cast<unsigned char>(c - 'A' + 'a')
            : static_cast<unsigned char>(c);
        h ^= static_cast<uint64_t>(lc);
        h *= UINT64_C(1099511628211);
    }
    return h;
}

PraRdrGuardVerdict ZeroFallbackRiderGuard::disambiguate(const char* nameOrId) noexcept {
    return pra_rdr_guard_disambiguate(nameOrId);
}

bool ZeroFallbackRiderGuard::verifyIsolation(const PraRdrGuardVerdict& verdict) noexcept {
    return pra_rdr_guard_verify_isolation(&verdict);
}

} // namespace pra::riders::guard
