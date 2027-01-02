/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <array>

namespace pra::assembly {

struct Vec4f {
  float x;
  float y;
  float z;
  float w;
};

inline Vec4f add_vec4(const Vec4f& a, const Vec4f& b) noexcept {
  return Vec4f{a.x + b.x, a.y + b.y, a.z + b.z, a.w + b.w};
}

}  // namespace pra::assembly
