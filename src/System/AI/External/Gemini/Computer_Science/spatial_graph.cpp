/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cstdint>
#include <cmath>
#include <vector>
#include <algorithm>

namespace pra::gemini::cs {

struct BspRect {
  int32_t x = 0;
  int32_t y = 0;
  int32_t width = 0;
  int32_t height = 0;
};

struct GraphNode {
  int32_t id = 0;
  double x = 0.0;
  double y = 0.0;
  bool walkable = true;
};

inline double heuristicDistance(const GraphNode& a, const GraphNode& b) noexcept {
  return std::hypot(b.x - a.x, b.y - a.y);
}

inline int32_t splitRoomAxis(const BspRect& rect, uint32_t seed, int32_t minSpan = 160) noexcept {
  const bool splitVertical = rect.width >= rect.height;
  const int32_t span = splitVertical ? rect.width : rect.height;
  if (span < minSpan * 2) return -1;
  const int32_t ratio = 35 + static_cast<int32_t>(seed % 31u);
  return std::clamp((span * ratio) / 100, minSpan, span - minSpan);
}

} // namespace pra::gemini::cs
