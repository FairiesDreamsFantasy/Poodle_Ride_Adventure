/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — DOM Focus Trap & Modal Input Arbiter AI (C++20 Header)
 */
#ifndef PRA_AI_DOM_FOCUS_TRAP_HPP
#define PRA_AI_DOM_FOCUS_TRAP_HPP

#include <cstdint>
#include <optional>
#include <vector>

namespace pra::ai::dom {

enum class LayerKind : std::uint8_t {
    Gameplay = 0,
    HudToolbar = 1,
    Inventory = 2,
    Storybook = 3,
    PoodleSelect = 4,
    RiderSelect = 5,
    TouchCommands = 6,
    PauseMenu = 7,
    AdInterstitial = 8,
    CriticalAlert = 9
};

enum class KeyKind : std::uint8_t {
    ArrowUp = 1,
    ArrowDown = 2,
    ArrowLeft = 3,
    ArrowRight = 4,
    Tab = 5,
    ShiftTab = 6,
    Enter = 7,
    Space = 8,
    Escape = 9,
    NumpadJoystick = 10,
    GamepadA = 11
};

enum class InputRoute : std::uint8_t {
    Blocked = 0,
    GameplayMove = 1,
    GameplayJump = 2,
    UiNavigate = 3,
    UiActivate = 4,
    UiDismiss = 5,
    FocusCycle = 6
};

struct FocusNode {
    std::uint32_t node_id{};
    std::int32_t tab_index{0};
    bool enabled{true};
    bool visible{true};
    bool aria_hidden{false};
    bool is_hud_control{false};
    double rect_x{0.0};
    double rect_y{0.0};
    double rect_w{0.0};
    double rect_h{0.0};

    [[nodiscard]] bool is_focusable() const noexcept;
    [[nodiscard]] double center_x() const noexcept { return rect_x + 0.5 * rect_w; }
    [[nodiscard]] double center_y() const noexcept { return rect_y + 0.5 * rect_h; }
};

struct ModalFrame {
    std::uint32_t modal_id{};
    LayerKind kind{LayerKind::Gameplay};
    std::uint32_t restore_node_id{0xFFFFFFFFu};
    std::uint32_t active_node_id{0xFFFFFFFFu};
    bool trap_focus{false};
    bool allow_escape_dismiss{true};
    bool blocks_gameplay_arrows{false};
    bool blocks_cedella_numpad{false};
};

struct DispatchDecision {
    InputRoute route{InputRoute::Blocked};
    std::uint32_t target_modal_id{0u};
    std::uint32_t next_focus_node_id{0xFFFFFFFFu};
    bool poodle_movement_allowed{false};
    bool cedella_joystick_allowed{false};
    bool hud_above_canvas_valid{true};
    double confidence_score{0.0};
};

class ModalFocusArbiter {
public:
    static constexpr std::uint32_t kInvalidNodeId = 0xFFFFFFFFu;
    static constexpr std::size_t kMaxDepth = 16u;

    explicit ModalFocusArbiter(std::uint32_t gameplay_focus_id = 1u) noexcept;

    [[nodiscard]] static int layer_priority(LayerKind kind) noexcept;
    [[nodiscard]] static bool is_ui_mode_layer(LayerKind kind) noexcept;
    [[nodiscard]] static bool verify_hud_above_canvas(
        const std::vector<FocusNode>& nodes,
        double canvas_top_px
    ) noexcept;

    bool push_modal(
        std::uint32_t modal_id,
        LayerKind kind,
        std::uint32_t restore_node_id,
        std::uint32_t initial_node_id,
        bool allow_escape_dismiss = true
    );

    std::optional<std::uint32_t> pop_modal();
    std::optional<std::uint32_t> pop_modal_by_id(std::uint32_t modal_id);

    [[nodiscard]] bool is_gameplay_blocked() const noexcept;
    [[nodiscard]] std::size_t depth() const noexcept { return frames_.size(); }
    [[nodiscard]] std::uint64_t signature() const noexcept;

    [[nodiscard]] static std::uint32_t cycle_focus_ring(
        const std::vector<FocusNode>& nodes,
        std::uint32_t current_node_id,
        int direction
    );

    [[nodiscard]] static std::uint32_t spatial_arrow_target(
        const std::vector<FocusNode>& nodes,
        std::uint32_t current_node_id,
        KeyKind arrow_key
    );

    [[nodiscard]] DispatchDecision arbitrate(
        KeyKind key,
        const std::vector<FocusNode>& nodes,
        double canvas_top_px
    );

private:
    std::vector<ModalFrame> frames_;
    std::uint32_t gameplay_focus_id_;
    std::uint64_t transitions_{0u};
};

}  // namespace pra::ai::dom

#endif  // PRA_AI_DOM_FOCUS_TRAP_HPP
