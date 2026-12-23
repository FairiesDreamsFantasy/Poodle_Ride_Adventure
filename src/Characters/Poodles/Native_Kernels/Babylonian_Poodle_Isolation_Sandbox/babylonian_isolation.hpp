// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstdint>

namespace pra::poodles::babylon {

enum class BabylonianSubject : std::uint8_t {
    None = 0,
    OlgaOlivia = 1,
    Chloe = 2
};

struct ChaoticFrame {
    double superficialDx{};
    double superficialDy{};
    double noisePettingSample{};
    double chaoticBarkHz{412.0};
    bool strictlyQuarantined{true};
};

class BabylonianIsolationSandbox {
public:
    static constexpr bool kUsesStep16System = false;
    static constexpr bool kUsesGallop123Rhythm = false;
    static constexpr bool kUsesElegantBark = false;
    static constexpr bool kUsesCraftedJump = false;
    static constexpr bool kWarmAndDryNose = false;

    explicit BabylonianIsolationSandbox(BabylonianSubject subject, std::uint32_t seed = 0x517CC1B7u) noexcept;

    ChaoticFrame stepChaotic(double dtMs) noexcept;
    [[nodiscard]] bool verifyZeroSharedArchitecture() const noexcept;

private:
    std::uint32_t nextU32() noexcept;

    BabylonianSubject subject_;
    std::uint32_t rng_;
};

} // namespace pra::poodles::babylon
