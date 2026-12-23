/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/DOM/Native_Kernels/dom_layout_engine.cpp
 *
 * C++20 implementation of DOM ViewportConstraintSolver and FrameBudgetMonitor.
 */

#include "dom_layout_engine.hpp"

namespace pra::dom {

namespace {

inline double safe_clamp(double v, double lo, double hi) noexcept {
  if (!std::isfinite(v)) return lo;
  return std::clamp(v, lo, hi);
}

}  // namespace

Orientation ViewportConstraintSolver::classify(double width_px, double height_px) noexcept {
  const double w = safe_clamp(width_px, 240.0, 16384.0);
  const double h = safe_clamp(height_px, 240.0, 16384.0);
  if (w >= h) return Orientation::Landscape;
  return (w < 600.0) ? Orientation::PhonePortrait : Orientation::TabletPortrait;
}

ViewportLayoutSolution ViewportConstraintSolver::solve(
    double width_px,
    double height_px,
    SafeAreaInsets insets,
    bool menu_collapsed,
    bool touch_deck_visible,
    bool retro_upper_landscape) noexcept {
  ViewportLayoutSolution sol{};
  const double w = safe_clamp(width_px, 280.0, 16384.0);
  const double h = safe_clamp(height_px, 320.0, 16384.0);
  const double top = safe_clamp(insets.top_px, 0.0, 120.0);
  const double bot = safe_clamp(insets.bottom_px, 0.0, 120.0);
  const double left = safe_clamp(insets.left_px, 0.0, 120.0);
  const double right = safe_clamp(insets.right_px, 0.0, 120.0);

  sol.orientation = classify(w, h);
  sol.usable_width_px = safe_clamp(w - left - right, 240.0, w);
  sol.usable_height_px = safe_clamp(h - top - bot, 240.0, h);

  const bool is_phone = (sol.orientation == Orientation::PhonePortrait);
  const bool is_tablet = (sol.orientation == Orientation::TabletPortrait);

  sol.menu_bar_height_px = menu_collapsed ? 0.0 : (is_phone ? 40.0 : 44.0);
  sol.hud_top_y_px = top + sol.menu_bar_height_px;
  sol.hud_height_px = is_phone ? 42.0 : (is_tablet ? 48.0 : 52.0);
  sol.canvas_top_y_px = sol.hud_top_y_px + sol.hud_height_px;

  const double rem_h = safe_clamp(
      sol.usable_height_px - sol.menu_bar_height_px - sol.hud_height_px, 120.0, sol.usable_height_px);

  if (sol.orientation == Orientation::Landscape) {
    sol.touch_deck_height_px = 0.0;
    sol.canvas_width_px = sol.usable_width_px;
    sol.canvas_height_px = rem_h;
  } else {
    const double deck_ratio = touch_deck_visible ? (is_phone ? 0.36 : 0.30) : 0.0;
    const double deck_min = touch_deck_visible ? (is_phone ? 176.0 : 210.0) : 0.0;
    const double deck_max = touch_deck_visible ? (is_phone ? 260.0 : 320.0) : 0.0;
    sol.touch_deck_height_px = touch_deck_visible
        ? safe_clamp(rem_h * deck_ratio, deck_min, std::min(deck_max, rem_h * 0.48))
        : 0.0;

    const double avail_h = safe_clamp(rem_h - sol.touch_deck_height_px, 120.0, rem_h);
    sol.canvas_width_px = sol.usable_width_px;
    sol.canvas_height_px = retro_upper_landscape
        ? safe_clamp(sol.canvas_width_px * 0.625, 140.0, avail_h)
        : avail_h;
  }

  sol.touch_deck_top_y_px = sol.canvas_top_y_px + sol.canvas_height_px;
  sol.hud_above_canvas_verified =
      (sol.hud_top_y_px + sol.hud_height_px) <= (sol.canvas_top_y_px + 1e-6);
  return sol;
}

int32_t ViewportConstraintSolver::cycle_focus(
    int32_t current, int32_t count, int32_t step, bool wrap) noexcept {
  if (count <= 0) return -1;
  int32_t next = current + step;
  if (wrap) {
    next %= count;
    if (next < 0) next += count;
    return next;
  }
  return std::clamp(next, 0, count - 1);
}

void FrameBudgetMonitor::record_frame(double raw_delta_ms) noexcept {
  const double dt = safe_clamp(raw_delta_ms, 1.0, 250.0);
  ema_ms_ = ema_ms_ * 0.88 + dt * 0.12;
  peak_ms_ = std::max(peak_ms_, dt);
  if (dt > ViewportConstraintSolver::kFrameBudgetMs * 1.45) {
    ++dropped_frames_;
    ++slow_streak_;
  } else {
    slow_streak_ = 0;
  }
  throttle_ = (slow_streak_ >= 12u) || (ema_ms_ > ViewportConstraintSolver::kFrameBudgetMs * 1.65);
}

}  // namespace pra::dom
