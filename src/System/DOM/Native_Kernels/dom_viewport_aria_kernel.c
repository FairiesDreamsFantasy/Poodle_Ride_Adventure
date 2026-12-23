/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/DOM/Native_Kernels/dom_viewport_aria_kernel.c
 *
 * Deterministic C11 implementation of DOM viewport layout constraints,
 * strict HUD-above-canvas enforcement (v0.9.9.7), ARIA live-region deduplication,
 * cyclic focus navigation, and 60 Hz frame jitter monitoring.
 */

#include "dom_viewport_aria_kernel.h"

#include <math.h>
#include <string.h>

static double pra_dom_clamp(double value, double lo, double hi) {
  if (!isfinite(value)) return lo;
  if (value < lo) return lo;
  if (value > hi) return hi;
  return value;
}

PraDomOrientation pra_dom_classify_orientation(double viewport_w_px, double viewport_h_px) {
  const double w = pra_dom_clamp(viewport_w_px, 240.0, 16384.0);
  const double h = pra_dom_clamp(viewport_h_px, 240.0, 16384.0);
  if (w >= h) {
    return PRA_ORIENT_LANDSCAPE;
  }
  return (w < 600.0) ? PRA_ORIENT_PHONE_PORTRAIT : PRA_ORIENT_TABLET_PORTRAIT;
}

PraViewportBudget pra_dom_solve_viewport_budget(
    double viewport_w_px,
    double viewport_h_px,
    PraSafeAreaInsets insets,
    bool menu_collapsed,
    bool touch_deck_visible,
    bool retro_upper_landscape) {
  PraViewportBudget out;
  memset(&out, 0, sizeof(out));

  const double w = pra_dom_clamp(viewport_w_px, 280.0, 16384.0);
  const double h = pra_dom_clamp(viewport_h_px, 320.0, 16384.0);
  const double top_in = pra_dom_clamp(insets.top_px, 0.0, 120.0);
  const double bot_in = pra_dom_clamp(insets.bottom_px, 0.0, 120.0);
  const double left_in = pra_dom_clamp(insets.left_px, 0.0, 120.0);
  const double right_in = pra_dom_clamp(insets.right_px, 0.0, 120.0);

  out.orientation = pra_dom_classify_orientation(w, h);
  out.usable_width_px = pra_dom_clamp(w - left_in - right_in, 240.0, w);
  out.usable_height_px = pra_dom_clamp(h - top_in - bot_in, 240.0, h);

  const bool is_phone = (out.orientation == PRA_ORIENT_PHONE_PORTRAIT);
  const bool is_tablet = (out.orientation == PRA_ORIENT_TABLET_PORTRAIT);

  out.menu_bar_height_px = menu_collapsed ? 0.0 : (is_phone ? 40.0 : 44.0);
  out.hud_top_y_px = top_in + out.menu_bar_height_px;
  out.hud_height_px = is_phone ? 42.0 : (is_tablet ? 48.0 : 52.0);
  out.canvas_top_y_px = out.hud_top_y_px + out.hud_height_px;

  const double remaining_h = pra_dom_clamp(
      out.usable_height_px - out.menu_bar_height_px - out.hud_height_px, 120.0, out.usable_height_px);

  if (out.orientation == PRA_ORIENT_LANDSCAPE) {
    out.touch_deck_height_px = 0.0;
    out.canvas_width_px = out.usable_width_px;
    out.canvas_height_px = remaining_h;
  } else {
    const double deck_ratio = touch_deck_visible ? (is_phone ? 0.36 : 0.30) : 0.0;
    const double deck_min = touch_deck_visible ? (is_phone ? 176.0 : 210.0) : 0.0;
    const double deck_max = touch_deck_visible ? (is_phone ? 260.0 : 320.0) : 0.0;
    out.touch_deck_height_px = touch_deck_visible
        ? pra_dom_clamp(remaining_h * deck_ratio, deck_min, fmin(deck_max, remaining_h * 0.48))
        : 0.0;

    const double available_canvas_h = pra_dom_clamp(remaining_h - out.touch_deck_height_px, 120.0, remaining_h);
    out.canvas_width_px = out.usable_width_px;
    if (retro_upper_landscape) {
      const double retro_16_10_h = out.canvas_width_px * 0.625;
      out.canvas_height_px = pra_dom_clamp(retro_16_10_h, 140.0, available_canvas_h);
    } else {
      out.canvas_height_px = available_canvas_h;
    }
  }

  out.touch_deck_top_y_px = out.canvas_top_y_px + out.canvas_height_px;
  /* Enforce Version 0.9.9.7 HUD placement invariant strictly ABOVE canvas */
  out.hud_strictly_above_canvas =
      (out.hud_top_y_px + out.hud_height_px) <= (out.canvas_top_y_px + 1e-6);

  return out;
}

int32_t pra_dom_cycle_focus_index(int32_t current_index, int32_t count, int32_t delta, bool wrap) {
  if (count <= 0) return -1;
  int32_t next = current_index + delta;
  if (wrap) {
    next %= count;
    if (next < 0) next += count;
    return next;
  }
  if (next < 0) return 0;
  if (next >= count) return count - 1;
  return next;
}

void pra_aria_queue_init(PraAriaQueue *queue, double min_polite_interval_ms) {
  if (!queue) return;
  memset(queue, 0, sizeof(*queue));
  queue->min_polite_interval_ms = pra_dom_clamp(min_polite_interval_ms, 50.0, 5000.0);
  queue->last_announced_ms = -1e9;
}

bool pra_aria_queue_should_accept(
    const PraAriaQueue *queue,
    uint32_t hash_id,
    PraAriaPriority priority,
    double now_ms) {
  if (!queue || !isfinite(now_ms)) return false;
  if (priority == PRA_ARIA_CRITICAL) return true;
  const double elapsed = now_ms - queue->last_announced_ms;
  if (hash_id == queue->last_hash_id && elapsed < queue->min_polite_interval_ms * 2.0) {
    return false;
  }
  if (priority == PRA_ARIA_POLITE && elapsed < queue->min_polite_interval_ms) {
    return false;
  }
  return true;
}

bool pra_aria_queue_push(
    PraAriaQueue *queue,
    uint32_t hash_id,
    PraAriaPriority priority,
    double now_ms,
    uint16_t length_chars) {
  if (!pra_aria_queue_should_accept(queue, hash_id, priority, now_ms)) {
    return false;
  }
  if (queue->count >= PRA_ARIA_QUEUE_CAPACITY) {
    queue->head = (queue->head + 1u) % PRA_ARIA_QUEUE_CAPACITY;
    queue->count--;
  }
  PraAriaEvent *slot = &queue->entries[queue->tail];
  slot->hash_id = hash_id;
  slot->priority = priority;
  slot->timestamp_ms = now_ms;
  slot->length_chars = length_chars;
  queue->tail = (queue->tail + 1u) % PRA_ARIA_QUEUE_CAPACITY;
  queue->count++;
  queue->last_hash_id = hash_id;
  queue->last_announced_ms = now_ms;
  return true;
}

bool pra_aria_queue_pop(PraAriaQueue *queue, PraAriaEvent *out_event) {
  if (!queue || !out_event || queue->count == 0u) return false;
  *out_event = queue->entries[queue->head];
  queue->head = (queue->head + 1u) % PRA_ARIA_QUEUE_CAPACITY;
  queue->count--;
  return true;
}

void pra_frame_watchdog_init(PraFrameWatchdog *wd) {
  if (!wd) return;
  memset(wd, 0, sizeof(*wd));
  wd->ema_delta_ms = PRA_DOM_FRAME_BUDGET_MS;
}

void pra_frame_watchdog_step(PraFrameWatchdog *wd, double raw_delta_ms) {
  if (!wd) return;
  const double dt = pra_dom_clamp(raw_delta_ms, 1.0, 250.0);
  const double alpha = 0.12;
  wd->ema_delta_ms = wd->ema_delta_ms * (1.0 - alpha) + dt * alpha;
  if (dt > wd->peak_delta_ms) {
    wd->peak_delta_ms = dt;
  }
  wd->total_frames++;
  if (dt > PRA_DOM_FRAME_BUDGET_MS * 1.45) {
    wd->dropped_frames++;
    wd->consecutive_slow_frames++;
  } else {
    wd->consecutive_slow_frames = 0u;
  }
  wd->thermal_throttle_recommended =
      (wd->consecutive_slow_frames >= 12u) || (wd->ema_delta_ms > PRA_DOM_FRAME_BUDGET_MS * 1.65);
}
