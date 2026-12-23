/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/DOM/Native_Kernels/dom_layout_engine.hpp
 *
 * C++20 Strongly-Typed DOM Viewport Constraint Solver, Bounded ARIA Ring Queue,
 * Cyclic Focus Trap, and 60 Hz Thermal Frame-Budget Monitor.
 */

#ifndef PRA_SYSTEM_DOM_LAYOUT_ENGINE_HPP
#define PRA_SYSTEM_DOM_LAYOUT_ENGINE_HPP

#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <optional>

namespace pra::dom {

enum class Orientation : uint8_t {
  Landscape = 0,
  PhonePortrait = 1,
  TabletPortrait = 2,
};

enum class AriaPriority : uint8_t {
  Polite = 0,
  Assertive = 1,
  Critical = 2,
};

struct SafeAreaInsets {
  double top_px{0.0};
  double right_px{0.0};
  double bottom_px{0.0};
  double left_px{0.0};
};

struct ViewportLayoutSolution {
  Orientation orientation{Orientation::Landscape};
  double usable_width_px{0.0};
  double usable_height_px{0.0};
  double menu_bar_height_px{0.0};
  double hud_top_y_px{0.0};
  double hud_height_px{0.0};
  double canvas_top_y_px{0.0};
  double canvas_width_px{0.0};
  double canvas_height_px{0.0};
  double touch_deck_top_y_px{0.0};
  double touch_deck_height_px{0.0};
  bool hud_above_canvas_verified{true};
};

struct AriaEventRecord {
  uint32_t hash_id{0};
  AriaPriority priority{AriaPriority::Polite};
  double timestamp_ms{0.0};
  uint16_t char_length{0};
};

class ViewportConstraintSolver {
 public:
  static constexpr double kTargetFps = 60.0;
  static constexpr double kFrameBudgetMs = 1000.0 / kTargetFps;

  static Orientation classify(double width_px, double height_px) noexcept;

  static ViewportLayoutSolution solve(
      double width_px,
      double height_px,
      SafeAreaInsets insets,
      bool menu_collapsed,
      bool touch_deck_visible,
      bool retro_upper_landscape) noexcept;

  static int32_t cycle_focus(int32_t current, int32_t count, int32_t step, bool wrap = true) noexcept;
};

template <std::size_t Capacity = 32>
class AriaAnnouncementRing {
 public:
  explicit AriaAnnouncementRing(double min_polite_interval_ms = 240.0) noexcept
      : min_polite_ms_(std::clamp(min_polite_interval_ms, 50.0, 5000.0)) {}

  bool enqueue(uint32_t hash_id, AriaPriority priority, double now_ms, uint16_t len) noexcept {
    if (!std::isfinite(now_ms)) return false;
    const double elapsed = now_ms - last_announced_ms_;
    if (priority != AriaPriority::Critical) {
      if (hash_id == last_hash_id_ && elapsed < min_polite_ms_ * 2.0) return false;
      if (priority == AriaPriority::Polite && elapsed < min_polite_ms_) return false;
    }
    if (count_ == Capacity) {
      head_ = (head_ + 1) % Capacity;
      --count_;
    }
    ring_[tail_] = AriaEventRecord{hash_id, priority, now_ms, len};
    tail_ = (tail_ + 1) % Capacity;
    ++count_;
    last_hash_id_ = hash_id;
    last_announced_ms_ = now_ms;
    return true;
  }

  std::optional<AriaEventRecord> dequeue() noexcept {
    if (count_ == 0) return std::nullopt;
    const AriaEventRecord rec = ring_[head_];
    head_ = (head_ + 1) % Capacity;
    --count_;
    return rec;
  }

  std::size_t size() const noexcept { return count_; }

 private:
  std::array<AriaEventRecord, Capacity> ring_{};
  std::size_t head_{0};
  std::size_t tail_{0};
  std::size_t count_{0};
  uint32_t last_hash_id_{0};
  double last_announced_ms_{-1e9};
  double min_polite_ms_{240.0};
};

class FrameBudgetMonitor {
 public:
  void record_frame(double raw_delta_ms) noexcept;
  double ema_ms() const noexcept { return ema_ms_; }
  double peak_ms() const noexcept { return peak_ms_; }
  uint32_t dropped_frames() const noexcept { return dropped_frames_; }
  bool needs_throttle() const noexcept { return throttle_; }

 private:
  double ema_ms_{ViewportConstraintSolver::kFrameBudgetMs};
  double peak_ms_{0.0};
  uint32_t slow_streak_{0};
  uint32_t dropped_frames_{0};
  bool throttle_{false};
};

}  // namespace pra::dom

#endif  // PRA_SYSTEM_DOM_LAYOUT_ENGINE_HPP
