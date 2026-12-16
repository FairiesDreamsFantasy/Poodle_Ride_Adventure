#include <cstdint>
#include <cmath>

namespace pra::gemini::smart_world {

inline double worldDiagonalFeet(double totalWidthFeet, double totalLengthFeet) noexcept {
  return std::hypot(totalWidthFeet, totalLengthFeet);
}

} // namespace pra::gemini::smart_world
