/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — DOM Focus Trap & Modal Input Arbiter AI (C11 Header)
 * Deterministic modal stack, UI-mode vs gameplay arrow-key capture isolation,
 * circular WCAG tab-ring solver, Cedella numpad lockout, and HUD-above-canvas
 * spatial focus verification.
 */
#ifndef PRA_AI_DOM_FOCUS_TRAP_H
#define PRA_AI_DOM_FOCUS_TRAP_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_DOM_MAX_STACK_DEPTH    16u
#define PRA_AI_DOM_MAX_FOCUS_NODES    64u
#define PRA_AI_DOM_INVALID_NODE_ID    0xFFFFFFFFu

typedef enum {
    PRA_AI_DOM_LAYER_GAMEPLAY         = 0,
    PRA_AI_DOM_LAYER_HUD_TOOLBAR      = 1,
    PRA_AI_DOM_LAYER_INVENTORY        = 2,
    PRA_AI_DOM_LAYER_STORYBOOK        = 3,
    PRA_AI_DOM_LAYER_POODLE_SELECT    = 4,
    PRA_AI_DOM_LAYER_RIDER_SELECT     = 5,
    PRA_AI_DOM_LAYER_TOUCH_COMMANDS   = 6,
    PRA_AI_DOM_LAYER_PAUSE_MENU       = 7,
    PRA_AI_DOM_LAYER_AD_INTERSTITIAL  = 8,
    PRA_AI_DOM_LAYER_CRITICAL_ALERT   = 9
} pra_ai_dom_layer_kind_t;

typedef enum {
    PRA_AI_DOM_KEY_ARROW_UP           = 1,
    PRA_AI_DOM_KEY_ARROW_DOWN         = 2,
    PRA_AI_DOM_KEY_ARROW_LEFT         = 3,
    PRA_AI_DOM_KEY_ARROW_RIGHT        = 4,
    PRA_AI_DOM_KEY_TAB                = 5,
    PRA_AI_DOM_KEY_SHIFT_TAB          = 6,
    PRA_AI_DOM_KEY_ENTER              = 7,
    PRA_AI_DOM_KEY_SPACE              = 8,
    PRA_AI_DOM_KEY_ESCAPE             = 9,
    PRA_AI_DOM_KEY_NUMPAD_JOYSTICK    = 10,
    PRA_AI_DOM_KEY_GAMEPAD_A          = 11
} pra_ai_dom_key_kind_t;

typedef enum {
    PRA_AI_DOM_ROUTE_BLOCKED          = 0,
    PRA_AI_DOM_ROUTE_GAMEPLAY_MOVE    = 1,
    PRA_AI_DOM_ROUTE_GAMEPLAY_JUMP    = 2,
    PRA_AI_DOM_ROUTE_UI_NAVIGATE      = 3,
    PRA_AI_DOM_ROUTE_UI_ACTIVATE      = 4,
    PRA_AI_DOM_ROUTE_UI_DISMISS       = 5,
    PRA_AI_DOM_ROUTE_FOCUS_CYCLE      = 6
} pra_ai_dom_route_t;

typedef struct {
    uint32_t node_id;
    int32_t  tab_index;
    uint8_t  enabled;
    uint8_t  visible;
    uint8_t  aria_hidden;
    uint8_t  is_hud_control;
    double   rect_x;
    double   rect_y;
    double   rect_w;
    double   rect_h;
} pra_ai_dom_focus_node_t;

typedef struct {
    uint32_t                modal_id;
    pra_ai_dom_layer_kind_t kind;
    uint32_t                restore_node_id;
    uint32_t                initial_node_id;
    uint32_t                active_node_id;
    uint8_t                 trap_focus;
    uint8_t                 allow_escape_dismiss;
    uint8_t                 blocks_gameplay_arrows;
    uint8_t                 blocks_cedella_numpad;
} pra_ai_dom_modal_frame_t;

typedef struct {
    pra_ai_dom_modal_frame_t frames[PRA_AI_DOM_MAX_STACK_DEPTH];
    size_t                   depth;
    uint32_t                 gameplay_focus_id;
    uint64_t                 transition_counter;
} pra_ai_dom_stack_t;

typedef struct {
    pra_ai_dom_route_t route;
    uint32_t           target_modal_id;
    uint32_t           next_focus_node_id;
    int32_t            poodle_movement_allowed;
    int32_t            cedella_joystick_allowed;
    int32_t            hud_above_canvas_valid;
    double             navigation_score;
} pra_ai_dom_dispatch_result_t;

void     pra_ai_dom_stack_init(pra_ai_dom_stack_t *stack, uint32_t gameplay_focus_id);
int32_t  pra_ai_dom_layer_priority(pra_ai_dom_layer_kind_t kind);
int32_t  pra_ai_dom_layer_is_ui_mode(pra_ai_dom_layer_kind_t kind);
int32_t  pra_ai_dom_push_modal(
    pra_ai_dom_stack_t      *stack,
    uint32_t                 modal_id,
    pra_ai_dom_layer_kind_t  kind,
    uint32_t                 restore_node_id,
    uint32_t                 initial_node_id,
    uint8_t                  allow_escape_dismiss
);
int32_t  pra_ai_dom_pop_modal(pra_ai_dom_stack_t *stack, uint32_t *out_restored_node_id);
int32_t  pra_ai_dom_pop_modal_by_id(
    pra_ai_dom_stack_t *stack,
    uint32_t            modal_id,
    uint32_t           *out_restored_node_id
);
const pra_ai_dom_modal_frame_t *pra_ai_dom_top_modal(const pra_ai_dom_stack_t *stack);
int32_t  pra_ai_dom_is_gameplay_blocked(const pra_ai_dom_stack_t *stack);
int32_t  pra_ai_dom_node_is_focusable(const pra_ai_dom_focus_node_t *node);
uint32_t pra_ai_dom_cycle_focus_ring(
    const pra_ai_dom_focus_node_t *nodes,
    size_t                         count,
    uint32_t                       current_node_id,
    int32_t                        direction
);
uint32_t pra_ai_dom_spatial_arrow_target(
    const pra_ai_dom_focus_node_t *nodes,
    size_t                         count,
    uint32_t                       current_node_id,
    pra_ai_dom_key_kind_t          arrow_key
);
int32_t  pra_ai_dom_verify_hud_above_canvas(
    const pra_ai_dom_focus_node_t *nodes,
    size_t                         count,
    double                         canvas_top_px
);
pra_ai_dom_dispatch_result_t pra_ai_dom_arbitrate_input(
    pra_ai_dom_stack_t            *stack,
    pra_ai_dom_key_kind_t          key,
    const pra_ai_dom_focus_node_t *nodes,
    size_t                         node_count,
    double                         canvas_top_px
);
uint64_t pra_ai_dom_stack_signature(const pra_ai_dom_stack_t *stack);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_DOM_FOCUS_TRAP_H */
