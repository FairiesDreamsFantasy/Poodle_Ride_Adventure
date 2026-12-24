// SPDX-License-Identifier: GPL-3.0-or-later
#include "babylonian_isolation.hpp"

namespace pra::poodles::babylon {

namespace {

double bipolar(std::uint32_t raw) noexcept {
    return (static_cast<double>(raw & 0x00FFFFFFu) / static_cast<double>(0x00FFFFFFu)) * 2.0 - 1.0;
}

} // namespace

BabylonianIsolationSandbox::BabylonianIsolationSandbox(
    BabylonianSubject subject,
    std::uint32_t seed
) noexcept
    : subject_(subject), rng_(seed == 0u ? 0x517CC1B7u : seed) {}

std::uint32_t BabylonianIsolationSandbox::nextU32() noexcept {
    std::uint32_t x = (rng_ == 0u) ? 0x9E3779B9u : rng_;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    rng_ = x;
    return x;
}

ChaoticFrame BabylonianIsolationSandbox::stepChaotic(double dtMs) noexcept {
    if (dtMs < 0.0 || subject_ == BabylonianSubject::None) return ChaoticFrame{};
    const std::uint32_t r1 = nextU32();
    const std::uint32_t r2 = nextU32();
    const std::uint32_t r3 = nextU32();
    return ChaoticFrame{
        .superficialDx = 2.4 * bipolar(r1),
        .superficialDy = 3.1 * bipolar(r2),
        .noisePettingSample = 0.38 * bipolar(r3),
        .chaoticBarkHz = 380.0 + 190.0 * (0.5 * (bipolar(r1 ^ r3) + 1.0)),
        .strictlyQuarantined = verifyZeroSharedArchitecture()
    };
}

bool BabylonianIsolationSandbox::verifyZeroSharedArchitecture() const noexcept {
    return !kUsesStep16System
        && !kUsesGallop123Rhythm
        && !kUsesElegantBark
        && !kUsesCraftedJump
        && !kWarmAndDryNose;
}

} // namespace pra::poodles::babylon
