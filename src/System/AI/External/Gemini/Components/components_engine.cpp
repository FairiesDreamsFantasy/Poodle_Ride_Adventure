/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cstdint>

namespace pra::gemini::components {

constexpr uint32_t combineSubsystemFlags(bool audio, bool visuals, bool physics, bool data) noexcept {
  return (audio ? 1u : 0u) | (visuals ? 2u : 0u) | (physics ? 4u : 0u) | (data ? 8u : 0u);
}

} // namespace pra::gemini::components
