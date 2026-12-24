/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — DOM Focus Trap & Modal Input Arbiter AI (C++20)
 */
#include "pra_ai_dom_focus_trap.hpp"

#include <algorithm>
#include <cmath>
#include <limits>

namespace pra::ai::dom {

bool FocusNode::is_focusable() const noexcept {
    return enabled && visible && !aria_hidden && tab_index >= 0 && rect_w > 0.0 && rect_h > 0.0;
}

ModalFocusArbiter::ModalFocusArbiter(std::uint32_t gameplay_focus_id) noexcept
    : gameplay_focus_id_(gameplay_focus_id) {
    frames_.reserve(kMaxDepth);
}

int ModalFocusArbiter::layer_priority(LayerKind kind) noexcept {
    switch (kind) {
        case LayerKind::Gameplay:       return 0;
        case LayerKind::HudToolbar:     return 10;
        case LayerKind::Inventory:      return 30;
        case LayerKind::Storybook:      return 35;
        case LayerKind::PoodleSelect:   return 40;
        case LayerKind::RiderSelect:    return 45;
        case LayerKind::TouchCommands:  return 50;
        case LayerKind::PauseMenu:      return 60;
        case LayerKind::AdInterstitial: return 80;
        case LayerKind::CriticalAlert:  return 100;
    }
    return -1;
}

bool ModalFocusArbiter::is_ui_mode_layer(LayerKind kind) noexcept {
    return kind != LayerKind::Gameplay;
}

bool ModalFocusArbiter::verify_hud_above_canvas(
    const std::vector<FocusNode>& nodes,
    double canvas_top_px
) noexcept {
    if (canvas_top_px < 0.0) {
        return false;
    }
    for (const auto& node : nodes) {
        if (node.is_hud_control && node.visible && (node.rect_y + node.rect_h) > canvas_top_px + 0.5) {
            return false;
        }
    }
    return true;
}

bool ModalFocusArbiter::push_modal(
    std::uint32_t modal_id,
    LayerKind kind,
    std::uint32_t restore_node_id,
    std::uint32_t initial_node_id,
    bool allow_escape_dismiss
) {
    if (frames_.size() >= kMaxDepth) {
        return false;
    }
    for (const auto& f : frames_) {
        if (f.modal_id == modal_id) {
            return false;
        }
    }
    ModalFrame frame{};
    frame.modal_id = modal_id;
    frame.kind = kind;
    frame.restore_node_id = restore_node_id;
    frame.active_node_id = initial_node_id;
    frame.trap_focus = (kind != LayerKind::Gameplay && kind != LayerKind::HudToolbar);
    frame.allow_escape_dismiss = (kind == LayerKind::AdInterstitial) ? false : allow_escape_dismiss;
    frame.blocks_gameplay_arrows = is_ui_mode_layer(kind);
    frame.blocks_cedella_numpad = is_ui_mode_layer(kind);

    const int prio = layer_priority(kind);
    auto pos = frames_.end();
    while (pos != frames_.begin() && layer_priority((pos - 1)->kind) > prio) {
        --pos;
    }
    frames_.insert(pos, frame);
    ++transitions_;
    return true;
}

std::optional<std::uint32_t> ModalFocusArbiter::pop_modal() {
    if (frames_.empty()) {
        return std::nullopt;
    }
    const ModalFrame popped = frames_.back();
    frames_.pop_back();
    ++transitions_;
    if (popped.restore_node_id != kInvalidNodeId) {
        return popped.restore_node_id;
    }
    if (!frames_.empty()) {
        return frames_.back().active_node_id;
    }
    return gameplay_focus_id_;
}

std::optional<std::uint32_t> ModalFocusArbiter::pop_modal_by_id(std::uint32_t modal_id) {
    auto it = std::find_if(frames_.begin(), frames_.end(), [modal_id](const ModalFrame& f) {
        return f.modal_id == modal_id;
    });
    if (it == frames_.end()) {
        return std::nullopt;
    }
    const std::uint32_t restore = it->restore_node_id;
    frames_.erase(it);
    ++transitions_;
    if (!frames_.empty()) {
        return frames_.back().active_node_id;
    }
    return (restore != kInvalidNodeId) ? restore : gameplay_focus_id_;
}

bool ModalFocusArbiter::is_gameplay_blocked() const noexcept {
    for (const auto& f : frames_) {
        if (f.blocks_gameplay_arrows) {
            return true;
        }
    }
    return false;
}

std::uint64_t ModalFocusArbiter::signature() const noexcept {
    std::uint64_t h = 14695981039346656037ULL;
    auto mix = [&h](std::uint64_t v) {
        h ^= v;
        h *= 1099511628211ULL;
    };
    mix(static_cast<std::uint64_t>(frames_.size()));
    mix(gameplay_focus_id_);
    for (const auto& f : frames_) {
        mix(f.modal_id);
        mix(static_cast<std::uint64_t>(f.kind));
        mix(f.active_node_id);
    }
    return h;
}

std::uint32_t ModalFocusArbiter::cycle_focus_ring(
    const std::vector<FocusNode>& nodes,
    std::uint32_t current_node_id,
    int direction
) {
    std::vector<std::size_t> valid;
    valid.reserve(nodes.size());
    for (std::size_t i = 0; i < nodes.size(); ++i) {
        if (nodes[i].is_focusable()) {
            valid.push_back(i);
        }
    }
    if (valid.empty()) {
        return kInvalidNodeId;
    }
    std::stable_sort(valid.begin(), valid.end(), [&nodes](std::size_t a, std::size_t b) {
        const bool a_pos = nodes[a].tab_index > 0;
        const bool b_pos = nodes[b].tab_index > 0;
        if (a_pos != b_pos) {
            return a_pos;
        }
        if (a_pos && nodes[a].tab_index != nodes[b].tab_index) {
            return nodes[a].tab_index < nodes[b].tab_index;
        }
        return a < b;
    });
    auto it = std::find_if(valid.begin(), valid.end(), [&nodes, current_node_id](std::size_t idx) {
        return nodes[idx].node_id == current_node_id;
    });
    if (it == valid.end()) {
        return direction >= 0 ? nodes[valid.front()].node_id : nodes[valid.back()].node_id;
    }
    const std::size_t pos = static_cast<std::size_t>(it - valid.begin());
    const std::size_t next = (direction >= 0)
        ? (pos + 1u) % valid.size()
        : (pos == 0u ? valid.size() - 1u : pos - 1u);
    return nodes[valid[next]].node_id;
}

std::uint32_t ModalFocusArbiter::spatial_arrow_target(
    const std::vector<FocusNode>& nodes,
    std::uint32_t current_node_id,
    KeyKind arrow_key
) {
    double dx_unit = 0.0;
    double dy_unit = 0.0;
    switch (arrow_key) {
        case KeyKind::ArrowUp:    dy_unit = -1.0; break;
        case KeyKind::ArrowDown:  dy_unit =  1.0; break;
        case KeyKind::ArrowLeft:  dx_unit = -1.0; break;
        case KeyKind::ArrowRight: dx_unit =  1.0; break;
        default: return current_node_id;
    }
    auto origin_it = std::find_if(nodes.begin(), nodes.end(), [current_node_id](const FocusNode& n) {
        return n.node_id == current_node_id;
    });
    if (origin_it == nodes.end()) {
        return cycle_focus_ring(nodes, kInvalidNodeId, 1);
    }
    const double ox = origin_it->center_x();
    const double oy = origin_it->center_y();
    std::uint32_t best_id = current_node_id;
    double best_cost = std::numeric_limits<double>::max();

    for (const auto& candidate : nodes) {
        if (candidate.node_id == current_node_id || !candidate.is_focusable()) {
            continue;
        }
        const double dx = candidate.center_x() - ox;
        const double dy = candidate.center_y() - oy;
        const double primary = dx * dx_unit + dy * dy_unit;
        if (primary <= 1.0) {
            continue;
        }
        const double ortho = std::abs(dx * (-dy_unit) + dy * dx_unit);
        const double cost = primary + 2.25 * ortho + 0.002 * (dx * dx + dy * dy) / (primary + 1.0);
        if (cost < best_cost) {
            best_cost = cost;
            best_id = candidate.node_id;
        }
    }
    if (best_id == current_node_id) {
        const int step = (arrow_key == KeyKind::ArrowUp || arrow_key == KeyKind::ArrowLeft) ? -1 : 1;
        return cycle_focus_ring(nodes, current_node_id, step);
    }
    return best_id;
}

DispatchDecision ModalFocusArbiter::arbitrate(
    KeyKind key,
    const std::vector<FocusNode>& nodes,
    double canvas_top_px
) {
    DispatchDecision decision{};
    decision.hud_above_canvas_valid = verify_hud_above_canvas(nodes, canvas_top_px);

    if (!is_gameplay_blocked()) {
        decision.poodle_movement_allowed = true;
        decision.cedella_joystick_allowed = true;
        decision.next_focus_node_id = gameplay_focus_id_;
        switch (key) {
            case KeyKind::ArrowUp:
            case KeyKind::ArrowDown:
            case KeyKind::ArrowLeft:
            case KeyKind::ArrowRight:
            case KeyKind::NumpadJoystick:
                decision.route = InputRoute::GameplayMove;
                decision.confidence_score = 1.0;
                break;
            case KeyKind::Space:
            case KeyKind::GamepadA:
                decision.route = InputRoute::GameplayJump;
                decision.confidence_score = 1.0;
                break;
            case KeyKind::Tab:
            case KeyKind::ShiftTab:
                decision.route = InputRoute::FocusCycle;
                decision.next_focus_node_id = cycle_focus_ring(
                    nodes, gameplay_focus_id_, key == KeyKind::Tab ? 1 : -1
                );
                decision.confidence_score = 0.85;
                break;
            default:
                decision.route = InputRoute::UiActivate;
                decision.confidence_score = 0.50;
                break;
        }
        return decision;
    }

    ModalFrame& top = frames_.back();
    decision.target_modal_id = top.modal_id;
    decision.poodle_movement_allowed = false;
    decision.cedella_joystick_allowed = false;

    switch (key) {
        case KeyKind::ArrowUp:
        case KeyKind::ArrowDown:
        case KeyKind::ArrowLeft:
        case KeyKind::ArrowRight:
            top.active_node_id = spatial_arrow_target(nodes, top.active_node_id, key);
            decision.next_focus_node_id = top.active_node_id;
            decision.route = InputRoute::UiNavigate;
            decision.confidence_score = 1.0;
            break;
        case KeyKind::Tab:
        case KeyKind::ShiftTab:
            top.active_node_id = cycle_focus_ring(nodes, top.active_node_id, key == KeyKind::Tab ? 1 : -1);
            decision.next_focus_node_id = top.active_node_id;
            decision.route = InputRoute::FocusCycle;
            decision.confidence_score = 0.95;
            break;
        case KeyKind::Enter:
        case KeyKind::Space:
        case KeyKind::GamepadA:
            decision.next_focus_node_id = top.active_node_id;
            decision.route = InputRoute::UiActivate;
            decision.confidence_score = 0.90;
            break;
        case KeyKind::Escape:
            if (top.allow_escape_dismiss) {
                decision.next_focus_node_id = pop_modal().value_or(gameplay_focus_id_);
                decision.route = InputRoute::UiDismiss;
                decision.confidence_score = 1.0;
            } else {
                decision.next_focus_node_id = top.active_node_id;
                decision.route = InputRoute::Blocked;
                decision.confidence_score = 0.0;
            }
            break;
        case KeyKind::NumpadJoystick:
            decision.next_focus_node_id = top.active_node_id;
            decision.route = InputRoute::Blocked;
            decision.confidence_score = 0.0;
            break;
    }
    return decision;
}

}  // namespace pra::ai::dom
