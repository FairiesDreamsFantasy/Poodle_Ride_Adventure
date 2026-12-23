/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Unified Input Arbiter Engine (C++20 Header)
 * Deterministic fixed-capacity event dispatcher, modality hysteresis state machine,
 * and priority-ordered input channel blending.
 */

#ifndef PRA_INPUT_ARBITER_ENGINE_HPP
#define PRA_INPUT_ARBITER_ENGINE_HPP

#include <array>
#include <cstddef>
#include <cstdint>

namespace pra::input::engine {

constexpr std::size_t kRingCapacity = 64;
constexpr std::size_t kActionSlots = 32;
constexpr double kHardwarePriorityWindowMs = 250.0;
constexpr double kFixedTimestepMs = 1000.0 / 60.0;

enum class Modality : std::uint8_t {
    None = 0,
    Keyboard = 1,
    Gamepad = 2,
    Touchscreen = 3
};

enum class UiContext : std::uint8_t {
    Gameplay = 0,
    Storybook = 1,
    Inventory = 2,
    Modal = 3,
    Paused = 4
};

struct RawInputPacket {
    std::uint64_t timestampUs{0};
    std::uint16_t actionSlot{0};
    Modality modality{Modality::None};
    bool pressed{false};
    float analog{0.0f};
    float vectorX{0.0f};
    float vectorY{0.0f};
};

struct ResolvedInputSnapshot {
    std::uint32_t heldMask{0};
    std::uint32_t justPressedMask{0};
    std::uint32_t justReleasedMask{0};
    std::array<float, kActionSlots> analogValues{};
    float moveX{0.0f};
    float moveY{0.0f};
    float turnNorm{0.0f};
    bool touchDeckVisible{false};
    bool movementLockedByUi{false};
    Modality activeModality{Modality::Keyboard};
    std::uint64_t simulationTick{0};
};

class InputArbiterEngine {
public:
    explicit InputArbiterEngine(bool touchCapable) noexcept;

    void setHardwarePresence(bool keyboardConnected, bool gamepadConnected, double nowMs) noexcept;
    void setUiContext(UiContext context) noexcept;
    void setTouchDeckExpanded(bool expanded) noexcept;
    [[nodiscard]] bool isTouchDeckExpanded() const noexcept;
    [[nodiscard]] bool shouldRenderTouchControls(double nowMs) const noexcept;

    bool enqueue(const RawInputPacket& packet) noexcept;
    ResolvedInputSnapshot advance(double deltaMs, double nowMs) noexcept;

    [[nodiscard]] std::uint32_t droppedPackets() const noexcept;
    [[nodiscard]] std::uint32_t modalityTransitions() const noexcept;
    [[nodiscard]] Modality activeModality() const noexcept;

private:
    static bool isMovementSlot(std::uint16_t slot) noexcept;
    static float clampUnit(float v, float lo, float hi) noexcept;
    void applyPacket(const RawInputPacket& packet, double nowMs) noexcept;

    std::array<RawInputPacket, kRingCapacity> ring_{};
    std::uint32_t head_{0};
    std::uint32_t tail_{0};
    std::uint32_t dropped_{0};

    bool touchCapable_{false};
    bool keyboardConnected_{false};
    bool gamepadConnected_{false};
    bool touchDeckVisible_{false};
    bool touchDeckExpanded_{false};

    double lastHardwareMs_{-10000.0};
    double lastTouchMs_{-10000.0};
    Modality activeModality_{Modality::Keyboard};
    UiContext uiContext_{UiContext::Gameplay};
    std::uint32_t modalityTransitions_{0};

    std::uint32_t prevHeldMask_{0};
    std::uint32_t currHeldMask_{0};
    std::array<float, kActionSlots> analog_{};
    float axisX_{0.0f};
    float axisY_{0.0f};
    double accumulatorMs_{0.0};
    std::uint64_t tick_{0};
};

} // namespace pra::input::engine

#endif // PRA_INPUT_ARBITER_ENGINE_HPP
