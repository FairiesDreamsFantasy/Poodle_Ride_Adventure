/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/DOM/Native_Kernels/dom_viewport_aria_kernel.h
 *
 * C11 Viewport Layout, HUD-Above-Canvas Invariant, ARIA Live-Region Ring Queue,
 * Focus-Trap Indexer, and 60 Hz Frame-Budget Watchdog for Poodle Ride Adventure.
 */

#ifndef PRA_SYSTEM_DOM_VIEWPORT_ARIA_KERNEL_H
#define PRA_SYSTEM_DOM_VIEWPORT_ARIA_KERNEL_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_DOM_TARGET_FPS 60.0
#define PRA_DOM_FRAME_BUDGET_MS (1000.0 / 60.0)
#define PRA_ARIA_QUEUE_CAPACITY 32u

typedef enum PraDomOrientation {
  PRA_ORIENT_LANDSCAPE = 0,
  PRA_ORIENT_PHONE_PORTRAIT = 1,
  PRA_ORIENT_TABLET_PORTRAIT = 2
} PraDomOrientation;

typedef enum PraAriaPriority {
  PRA_ARIA_POLITE = 0,
  PRA_ARIA_ASSERTIVE = 1,
  PRA_ARIA_CRITICAL = 2
} PraAriaPriority;

typedef struct PraSafeAreaInsets {
  double top_px;
  double right_px;
  double bottom_px;
  double left_px;
} PraSafeAreaInsets;

typedef struct PraViewportBudget {
  PraDomOrientation orientation;
  double usable_width_px;
  double usable_height_px;
  double menu_bar_height_px;
  double hud_top_y_px;
  double hud_height_px;
  double canvas_top_y_px;
  double canvas_width_px;
  double canvas_height_px;
  double touch_deck_top_y_px;
  double touch_deck_height_px;
  bool hud_strictly_above_canvas;
} PraViewportBudget;

typedef struct PraAriaEvent {
  uint32_t hash_id;
  PraAriaPriority priority;
  double timestamp_ms;
  uint16_t length_chars;
} PraAriaEvent;

typedef struct PraAriaQueue {
  PraAriaEvent entries[PRA_ARIA_QUEUE_CAPACITY];
  uint32_t head;
  uint32_t tail;
  uint32_t count;
  uint32_t last_hash_id;
  double last_announced_ms;
  double min_polite_interval_ms;
} PraAriaQueue;

typedef struct PraFrameWatchdog {
  double ema_delta_ms;
  double peak_delta_ms;
  uint32_t consecutive_slow_frames;
  uint32_t total_frames;
  uint32_t dropped_frames;
  bool thermal_throttle_recommended;
} PraFrameWatchdog;

PraDomOrientation pra_dom_classify_orientation(double viewport_w_px, double viewport_h_px);

PraViewportBudget pra_dom_solve_viewport_budget(
    double viewport_w_px,
    double viewport_h_px,
    PraSafeAreaInsets insets,
    bool menu_collapsed,
    bool touch_deck_visible,
    bool retro_upper_landscape);

int32_t pra_dom_cycle_focus_index(int32_t current_index, int32_t count, int32_t delta, bool wrap);

void pra_aria_queue_init(PraAriaQueue *queue, double min_polite_interval_ms);
bool pra_aria_queue_should_accept(
    const PraAriaQueue *queue,
    uint32_t hash_id,
    PraAriaPriority priority,
    double now_ms);
bool pra_aria_queue_push(
    PraAriaQueue *queue,
    uint32_t hash_id,
    PraAriaPriority priority,
    double now_ms,
    uint16_t length_chars);
bool pra_aria_queue_pop(PraAriaQueue *queue, PraAriaEvent *out_event);

void pra_frame_watchdog_init(PraFrameWatchdog *wd);
void pra_frame_watchdog_step(PraFrameWatchdog *wd, double raw_delta_ms);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SYSTEM_DOM_VIEWPORT_ARIA_KERNEL_H */
