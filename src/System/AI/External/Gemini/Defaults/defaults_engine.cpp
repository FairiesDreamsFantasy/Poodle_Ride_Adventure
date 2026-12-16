#include <algorithm>

namespace pra::gemini::defaults {

constexpr double clampSamplingTemperature(double temp) noexcept {
  return std::clamp(temp, 0.0, 2.0);
}

} // namespace pra::gemini::defaults
