/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — DOM Focus Trap & Modal Input Arbiter AI (C11)
 * Implements deterministic modal stacking, UI-mode arrow-key isolation
 * (Storybook, Inventory, Touch Commands, Selection, Pause, Ad Interstitial),
 * WCAG circular tab-ring traversal, directional spatial UI focus navigation,
 * and v0.9.9.7 HUD-above-canvas layout validation.
 */
#include "pra_ai_dom_focus_trap.h"
#include <math.h>

static uint64_t pra_dom_fnv_mix(uint64_t h, uint64_t v) {
    h ^= v;
    h *= 1099511628211ULL;
    return h;
}

void pra_ai_dom_stack_init(pra_ai_dom_stack_t *stack, uint32_t gameplay_focus_id) {
    if (!stack) {
        return;
    }
    stack->depth = 0u;
    stack->gameplay_focus_id = gameplay_focus_id;
    stack->transition_counter = 0u;
    for (size_t i = 0; i < PRA_AI_DOM_MAX_STACK_DEPTH; ++i) {
        stack->frames[i].modal_id = 0u;
        stack->frames[i].kind = PRA_AI_DOM_LAYER_GAMEPLAY;
        stack->frames[i].restore_node_id = PRA_AI_DOM_INVALID_NODE_ID;
        stack->frames[i].initial_node_id = PRA_AI_DOM_INVALID_NODE_ID;
        stack->frames[i].active_node_id = PRA_AI_DOM_INVALID_NODE_ID;
        stack->frames[i].trap_focus = 0u;
        stack->frames[i].allow_escape_dismiss = 0u;
        stack->frames[i].blocks_gameplay_arrows = 0u;
        stack->frames[i].blocks_cedella_numpad = 0u;
    }
}

int32_t pra_ai_dom_layer_priority(pra_ai_dom_layer_kind_t kind) {
    switch (kind) {
        case PRA_AI_DOM_LAYER_GAMEPLAY:        return 0;
        case PRA_AI_DOM_LAYER_HUD_TOOLBAR:     return 10;
        case PRA_AI_DOM_LAYER_INVENTORY:       return 30;
        case PRA_AI_DOM_LAYER_STORYBOOK:       return 35;
        case PRA_AI_DOM_LAYER_POODLE_SELECT:   return 40;
        case PRA_AI_DOM_LAYER_RIDER_SELECT:    return 45;
        case PRA_AI_DOM_LAYER_TOUCH_COMMANDS:  return 50;
        case PRA_AI_DOM_LAYER_PAUSE_MENU:      return 60;
        case PRA_AI_DOM_LAYER_AD_INTERSTITIAL: return 80;
        case PRA_AI_DOM_LAYER_CRITICAL_ALERT:  return 100;
        default:                               return -1;
    }
}

int32_t pra_ai_dom_layer_is_ui_mode(pra_ai_dom_layer_kind_t kind) {
    return (kind != PRA_AI_DOM_LAYER_GAMEPLAY) ? 1 : 0;
}

int32_t pra_ai_dom_push_modal(
    pra_ai_dom_stack_t      *stack,
    uint32_t                 modal_id,
    pra_ai_dom_layer_kind_t  kind,
    uint32_t                 restore_node_id,
    uint32_t                 initial_node_id,
    uint8_t                  allow_escape_dismiss
) {
    if (!stack || stack->depth >= PRA_AI_DOM_MAX_STACK_DEPTH) {
        return -1;
    }
    if (pra_ai_dom_layer_priority(kind) < 0) {
        return -2;
    }
    /* Prevent duplicate modal IDs on the stack */
    for (size_t i = 0; i < stack->depth; ++i) {
        if (stack->frames[i].modal_id == modal_id) {
            return -3;
        }
    }
    pra_ai_dom_modal_frame_t frame;
    frame.modal_id = modal_id;
    frame.kind = kind;
    frame.restore_node_id = restore_node_id;
    frame.initial_node_id = initial_node_id;
    frame.active_node_id = initial_node_id;
    frame.trap_focus = (kind != PRA_AI_DOM_LAYER_GAMEPLAY && kind != PRA_AI_DOM_LAYER_HUD_TOOLBAR) ? 1u : 0u;
    frame.allow_escape_dismiss = (kind == PRA_AI_DOM_LAYER_AD_INTERSTITIAL) ? 0u : (allow_escape_dismiss ? 1u : 0u);
    frame.blocks_gameplay_arrows = pra_ai_dom_layer_is_ui_mode(kind) ? 1u : 0u;
    frame.blocks_cedella_numpad = pra_ai_dom_layer_is_ui_mode(kind) ? 1u : 0u;

    /* Insert respecting non-decreasing priority while preserving LIFO among equal priorities */
    int32_t new_prio = pra_ai_dom_layer_priority(kind);
    size_t insert_idx = stack->depth;
    while (insert_idx > 0 && pra_ai_dom_layer_priority(stack->frames[insert_idx - 1u].kind) > new_prio) {
        stack->frames[insert_idx] = stack->frames[insert_idx - 1u];
        --insert_idx;
    }
    stack->frames[insert_idx] = frame;
    stack->depth += 1u;
    stack->transition_counter += 1u;
    return (int32_t)insert_idx;
}

int32_t pra_ai_dom_pop_modal(pra_ai_dom_stack_t *stack, uint32_t *out_restored_node_id) {
    if (!stack || stack->depth == 0u) {
        if (out_restored_node_id) {
            *out_restored_node_id = stack ? stack->gameplay_focus_id : PRA_AI_DOM_INVALID_NODE_ID;
        }
        return -1;
    }
    const pra_ai_dom_modal_frame_t popped = stack->frames[stack->depth - 1u];
    stack->depth -= 1u;
    stack->transition_counter += 1u;
    if (out_restored_node_id) {
        if (popped.restore_node_id != PRA_AI_DOM_INVALID_NODE_ID) {
            *out_restored_node_id = popped.restore_node_id;
        } else if (stack->depth > 0u) {
            *out_restored_node_id = stack->frames[stack->depth - 1u].active_node_id;
        } else {
            *out_restored_node_id = stack->gameplay_focus_id;
        }
    }
    return 0;
}

int32_t pra_ai_dom_pop_modal_by_id(
    pra_ai_dom_stack_t *stack,
    uint32_t            modal_id,
    uint32_t           *out_restored_node_id
) {
    if (!stack || stack->depth == 0u) {
        return -1;
    }
    size_t found = stack->depth;
    for (size_t i = 0; i < stack->depth; ++i) {
        if (stack->frames[i].modal_id == modal_id) {
            found = i;
            break;
        }
    }
    if (found == stack->depth) {
        return -2;
    }
    uint32_t restored = stack->frames[found].restore_node_id;
    for (size_t i = found; i + 1u < stack->depth; ++i) {
        stack->frames[i] = stack->frames[i + 1u];
    }
    stack->depth -= 1u;
    stack->transition_counter += 1u;
    if (out_restored_node_id) {
        if (stack->depth > 0u) {
            *out_restored_node_id = stack->frames[stack->depth - 1u].active_node_id;
        } else if (restored != PRA_AI_DOM_INVALID_NODE_ID) {
            *out_restored_node_id = restored;
        } else {
            *out_restored_node_id = stack->gameplay_focus_id;
        }
    }
    return 0;
}

const pra_ai_dom_modal_frame_t *pra_ai_dom_top_modal(const pra_ai_dom_stack_t *stack) {
    if (!stack || stack->depth == 0u) {
        return NULL;
    }
    return &stack->frames[stack->depth - 1u];
}

int32_t pra_ai_dom_is_gameplay_blocked(const pra_ai_dom_stack_t *stack) {
    if (!stack) {
        return 1;
    }
    for (size_t i = 0; i < stack->depth; ++i) {
        if (stack->frames[i].blocks_gameplay_arrows != 0u) {
            return 1;
        }
    }
    return 0;
}

int32_t pra_ai_dom_node_is_focusable(const pra_ai_dom_focus_node_t *node) {
    if (!node) {
        return 0;
    }
    if (!node->enabled || !node->visible || node->aria_hidden) {
        return 0;
    }
    if (node->tab_index < 0) {
        return 0;
    }
    if (node->rect_w <= 0.0 || node->rect_h <= 0.0) {
        return 0;
    }
    return 1;
}

static int pra_dom_order_before(const pra_ai_dom_focus_node_t *a, size_t idx_a,
                                const pra_ai_dom_focus_node_t *b, size_t idx_b) {
    /* HTML tabbing order: positive tabIndex ascending first, then tabIndex == 0 in DOM order */
    int a_pos = (a->tab_index > 0) ? 1 : 0;
    int b_pos = (b->tab_index > 0) ? 1 : 0;
    if (a_pos != b_pos) {
        return a_pos > b_pos;
    }
    if (a_pos && a->tab_index != b->tab_index) {
        return a->tab_index < b->tab_index;
    }
    return idx_a < idx_b;
}

uint32_t pra_ai_dom_cycle_focus_ring(
    const pra_ai_dom_focus_node_t *nodes,
    size_t                         count,
    uint32_t                       current_node_id,
    int32_t                        direction
) {
    if (!nodes || count == 0u) {
        return PRA_AI_DOM_INVALID_NODE_ID;
    }
    size_t ordered[PRA_AI_DOM_MAX_FOCUS_NODES];
    size_t valid_count = 0u;
    size_t cap = (count > PRA_AI_DOM_MAX_FOCUS_NODES) ? PRA_AI_DOM_MAX_FOCUS_NODES : count;
    for (size_t i = 0; i < cap; ++i) {
        if (pra_ai_dom_node_is_focusable(&nodes[i])) {
            ordered[valid_count++] = i;
        }
    }
    if (valid_count == 0u) {
        return PRA_AI_DOM_INVALID_NODE_ID;
    }
    /* Insertion sort by HTML sequential focus navigation order */
    for (size_t i = 1; i < valid_count; ++i) {
        size_t key_idx = ordered[i];
        size_t j = i;
        while (j > 0 && pra_dom_order_before(&nodes[key_idx], key_idx, &nodes[ordered[j - 1u]], ordered[j - 1u])) {
            ordered[j] = ordered[j - 1u];
            --j;
        }
        ordered[j] = key_idx;
    }
    size_t current_pos = valid_count;
    for (size_t i = 0; i < valid_count; ++i) {
        if (nodes[ordered[i]].node_id == current_node_id) {
            current_pos = i;
            break;
        }
    }
    if (current_pos == valid_count) {
        return (direction >= 0) ? nodes[ordered[0]].node_id : nodes[ordered[valid_count - 1u]].node_id;
    }
    size_t next_pos;
    if (direction >= 0) {
        next_pos = (current_pos + 1u) % valid_count;
    } else {
        next_pos = (current_pos == 0u) ? (valid_count - 1u) : (current_pos - 1u);
    }
    return nodes[ordered[next_pos]].node_id;
}

uint32_t pra_ai_dom_spatial_arrow_target(
    const pra_ai_dom_focus_node_t *nodes,
    size_t                         count,
    uint32_t                       current_node_id,
    pra_ai_dom_key_kind_t          arrow_key
) {
    if (!nodes || count == 0u) {
        return PRA_AI_DOM_INVALID_NODE_ID;
    }
    double dir_x = 0.0;
    double dir_y = 0.0;
    switch (arrow_key) {
        case PRA_AI_DOM_KEY_ARROW_UP:    dir_y = -1.0; break;
        case PRA_AI_DOM_KEY_ARROW_DOWN:  dir_y =  1.0; break;
        case PRA_AI_DOM_KEY_ARROW_LEFT:  dir_x = -1.0; break;
        case PRA_AI_DOM_KEY_ARROW_RIGHT: dir_x =  1.0; break;
        default: return current_node_id;
    }
    const pra_ai_dom_focus_node_t *origin = NULL;
    for (size_t i = 0; i < count; ++i) {
        if (nodes[i].node_id == current_node_id) {
            origin = &nodes[i];
            break;
        }
    }
    if (!origin) {
        return pra_ai_dom_cycle_focus_ring(nodes, count, PRA_AI_DOM_INVALID_NODE_ID, 1);
    }
    double ox = origin->rect_x + 0.5 * origin->rect_w;
    double oy = origin->rect_y + 0.5 * origin->rect_h;
    uint32_t best_id = current_node_id;
    double best_cost = 1e18;

    for (size_t i = 0; i < count; ++i) {
        if (nodes[i].node_id == current_node_id || !pra_ai_dom_node_is_focusable(&nodes[i])) {
            continue;
        }
        double cx = nodes[i].rect_x + 0.5 * nodes[i].rect_w;
        double cy = nodes[i].rect_y + 0.5 * nodes[i].rect_h;
        double dx = cx - ox;
        double dy = cy - oy;
        double primary = dx * dir_x + dy * dir_y;
        if (primary <= 1.0) {
            continue;
        }
        double orthogonal = fabs(dx * (-dir_y) + dy * dir_x);
        /* Weighted conic metric prioritizing aligned elements in W3C CSS Spatial Navigation */
        double cost = primary + 2.25 * orthogonal + 0.002 * (dx * dx + dy * dy) / (primary + 1.0);
        if (cost < best_cost) {
            best_cost = cost;
            best_id = nodes[i].node_id;
        }
    }
    if (best_id == current_node_id) {
        int32_t step = (arrow_key == PRA_AI_DOM_KEY_ARROW_UP || arrow_key == PRA_AI_DOM_KEY_ARROW_LEFT) ? -1 : 1;
        return pra_ai_dom_cycle_focus_ring(nodes, count, current_node_id, step);
    }
    return best_id;
}

int32_t pra_ai_dom_verify_hud_above_canvas(
    const pra_ai_dom_focus_node_t *nodes,
    size_t                         count,
    double                         canvas_top_px
) {
    if (!nodes || canvas_top_px < 0.0) {
        return 0;
    }
    for (size_t i = 0; i < count; ++i) {
        if (nodes[i].is_hud_control && nodes[i].visible) {
            double bottom_px = nodes[i].rect_y + nodes[i].rect_h;
            if (bottom_px > canvas_top_px + 0.5) {
                return 0;
            }
        }
    }
    return 1;
}

pra_ai_dom_dispatch_result_t pra_ai_dom_arbitrate_input(
    pra_ai_dom_stack_t            *stack,
    pra_ai_dom_key_kind_t          key,
    const pra_ai_dom_focus_node_t *nodes,
    size_t                         node_count,
    double                         canvas_top_px
) {
    pra_ai_dom_dispatch_result_t res;
    res.route = PRA_AI_DOM_ROUTE_BLOCKED;
    res.target_modal_id = 0u;
    res.next_focus_node_id = PRA_AI_DOM_INVALID_NODE_ID;
    res.poodle_movement_allowed = 0;
    res.cedella_joystick_allowed = 0;
    res.hud_above_canvas_valid = pra_ai_dom_verify_hud_above_canvas(nodes, node_count, canvas_top_px);
    res.navigation_score = 0.0;

    if (!stack) {
        return res;
    }
    int32_t blocked = pra_ai_dom_is_gameplay_blocked(stack);
    if (!blocked) {
        res.poodle_movement_allowed = 1;
        res.cedella_joystick_allowed = 1;
        res.next_focus_node_id = stack->gameplay_focus_id;
        switch (key) {
            case PRA_AI_DOM_KEY_ARROW_UP:
            case PRA_AI_DOM_KEY_ARROW_DOWN:
            case PRA_AI_DOM_KEY_ARROW_LEFT:
            case PRA_AI_DOM_KEY_ARROW_RIGHT:
            case PRA_AI_DOM_KEY_NUMPAD_JOYSTICK:
                res.route = PRA_AI_DOM_ROUTE_GAMEPLAY_MOVE;
                res.navigation_score = 1.0;
                break;
            case PRA_AI_DOM_KEY_SPACE:
            case PRA_AI_DOM_KEY_GAMEPAD_A:
                res.route = PRA_AI_DOM_ROUTE_GAMEPLAY_JUMP;
                res.navigation_score = 1.0;
                break;
            case PRA_AI_DOM_KEY_TAB:
            case PRA_AI_DOM_KEY_SHIFT_TAB:
                res.route = PRA_AI_DOM_ROUTE_FOCUS_CYCLE;
                res.next_focus_node_id = pra_ai_dom_cycle_focus_ring(
                    nodes, node_count, stack->gameplay_focus_id,
                    (key == PRA_AI_DOM_KEY_TAB) ? 1 : -1
                );
                res.navigation_score = 0.85;
                break;
            default:
                res.route = PRA_AI_DOM_ROUTE_UI_ACTIVATE;
                res.navigation_score = 0.5;
                break;
        }
        return res;
    }

    /* UI Mode active: strictly forbid poodle movement & Cedella joystick steering */
    pra_ai_dom_modal_frame_t *top = &stack->frames[stack->depth - 1u];
    res.target_modal_id = top->modal_id;
    res.poodle_movement_allowed = 0;
    res.cedella_joystick_allowed = 0;

    switch (key) {
        case PRA_AI_DOM_KEY_ARROW_UP:
        case PRA_AI_DOM_KEY_ARROW_DOWN:
        case PRA_AI_DOM_KEY_ARROW_LEFT:
        case PRA_AI_DOM_KEY_ARROW_RIGHT: {
            uint32_t next_id = pra_ai_dom_spatial_arrow_target(nodes, node_count, top->active_node_id, key);
            top->active_node_id = next_id;
            res.next_focus_node_id = next_id;
            res.route = PRA_AI_DOM_ROUTE_UI_NAVIGATE;
            res.navigation_score = 1.0;
            break;
        }
        case PRA_AI_DOM_KEY_TAB:
        case PRA_AI_DOM_KEY_SHIFT_TAB: {
            int32_t dir = (key == PRA_AI_DOM_KEY_TAB) ? 1 : -1;
            uint32_t next_id = pra_ai_dom_cycle_focus_ring(nodes, node_count, top->active_node_id, dir);
            top->active_node_id = next_id;
            res.next_focus_node_id = next_id;
            res.route = PRA_AI_DOM_ROUTE_FOCUS_CYCLE;
            res.navigation_score = 0.95;
            break;
        }
        case PRA_AI_DOM_KEY_ENTER:
        case PRA_AI_DOM_KEY_SPACE:
        case PRA_AI_DOM_KEY_GAMEPAD_A:
            res.next_focus_node_id = top->active_node_id;
            res.route = PRA_AI_DOM_ROUTE_UI_ACTIVATE;
            res.navigation_score = 0.90;
            break;
        case PRA_AI_DOM_KEY_ESCAPE:
            if (top->allow_escape_dismiss) {
                uint32_t restored = PRA_AI_DOM_INVALID_NODE_ID;
                pra_ai_dom_pop_modal(stack, &restored);
                res.next_focus_node_id = restored;
                res.route = PRA_AI_DOM_ROUTE_UI_DISMISS;
                res.navigation_score = 1.0;
            } else {
                res.next_focus_node_id = top->active_node_id;
                res.route = PRA_AI_DOM_ROUTE_BLOCKED;
                res.navigation_score = 0.0;
            }
            break;
        case PRA_AI_DOM_KEY_NUMPAD_JOYSTICK:
        default:
            res.next_focus_node_id = top->active_node_id;
            res.route = PRA_AI_DOM_ROUTE_BLOCKED;
            res.navigation_score = 0.0;
            break;
    }
    return res;
}

uint64_t pra_ai_dom_stack_signature(const pra_ai_dom_stack_t *stack) {
    uint64_t h = 14695981039346656037ULL;
    if (!stack) {
        return h;
    }
    h = pra_dom_fnv_mix(h, (uint64_t)stack->depth);
    h = pra_dom_fnv_mix(h, (uint64_t)stack->gameplay_focus_id);
    for (size_t i = 0; i < stack->depth; ++i) {
        h = pra_dom_fnv_mix(h, (uint64_t)stack->frames[i].modal_id);
        h = pra_dom_fnv_mix(h, (uint64_t)stack->frames[i].kind);
        h = pra_dom_fnv_mix(h, (uint64_t)stack->frames[i].active_node_id);
    }
    return h;
}
