// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Arena Spatial Discovery & Predictive Preloader AI (C++20 Header)

#ifndef PRA_AI_STREAM_HPP
#define PRA_AI_STREAM_HPP

#include <cstddef>
#include <cstdint>
#include <vector>

namespace pra::ai::stream {

enum class SectorState : std::uint8_t {
    Unloaded = 0,
    Queued   = 1,
    Resident = 2,
    Pinned   = 3
};

struct Aabb2D {
    double min_x{0.0};
    double min_y{0.0};
    double max_x{0.0};
    double max_y{0.0};

    [[nodiscard]] double center_x() const noexcept { return 0.5 * (min_x + max_x); }
    [[nodiscard]] double center_y() const noexcept { return 0.5 * (min_y + max_y); }
    [[nodiscard]] double distance_to(double px, double py) const noexcept;
};

struct PortalAperture {
    std::uint32_t portal_id{0};
    std::uint32_t from_sector{0};
    std::uint32_t to_sector{0};
    double ax{0.0};
    double ay{0.0};
    double bx{0.0};
    double by{0.0};
    bool is_open{true};
};

struct SectorRecord {
    std::uint32_t sector_id{0};
    std::uint32_t level_index{0};
    std::uint64_t morton_key{0};
    Aabb2D bounds{};
    std::uint64_t footprint_bytes{0};
    std::uint64_t last_touch_tick{0};
    double priority_score{0.0};
    SectorState state{SectorState::Unloaded};
    bool discovered{false};
    bool visible_now{false};
};

struct ObserverPose {
    double x{0.0};
    double y{0.0};
    double vx{0.0};
    double vy{0.0};
    double heading_rad{0.0};
    double fov_rad{1.5707963267948966};
    double max_view_dist{240.0};
    double lookahead_sec{1.5};
    std::uint32_t current_level{0};
    std::uint64_t tick{0};
};

struct StreamPlan {
    std::vector<std::uint32_t> load_ids;
    std::vector<std::uint32_t> evict_ids;
    std::uint64_t projected_bytes{0};
    std::uint32_t visible_count{0};
    std::uint32_t discovered_count{0};
};

class SpatialPreloaderEngine {
public:
    static constexpr std::uint64_t kDefaultBudgetBytes = 96ULL * 1024ULL * 1024ULL;

    explicit SpatialPreloaderEngine(std::uint64_t budget_bytes = kDefaultBudgetBytes) noexcept;

    [[nodiscard]] static std::uint64_t morton_encode(std::uint32_t gx, std::uint32_t gy) noexcept;
    static void morton_decode(std::uint64_t code, std::uint32_t& gx, std::uint32_t& gy) noexcept;

    bool register_sector(std::uint32_t sector_id,
                         std::uint32_t level_index,
                         const Aabb2D& bounds,
                         std::uint64_t footprint_bytes,
                         bool pin_level_zero);

    void register_portal(const PortalAperture& portal);

    [[nodiscard]] bool is_in_frustum(const Aabb2D& bounds, const ObserverPose& obs) const noexcept;
    [[nodiscard]] bool is_portal_visible(const PortalAperture& portal, const ObserverPose& obs) const noexcept;
    [[nodiscard]] double score_sector(const SectorRecord& sec, const ObserverPose& obs, bool portal_reachable) const noexcept;

    [[nodiscard]] StreamPlan step(const ObserverPose& obs, std::size_t max_loads_per_tick = 2);
    [[nodiscard]] double discovery_ratio(std::uint32_t level_index) const noexcept;
    [[nodiscard]] std::uint64_t resident_bytes() const noexcept { return resident_bytes_; }
    [[nodiscard]] std::uint64_t budget_bytes() const noexcept { return budget_bytes_; }
    [[nodiscard]] std::uint64_t eviction_count() const noexcept { return eviction_events_; }

private:
    std::vector<SectorRecord> sectors_;
    std::vector<PortalAperture> portals_;
    std::uint64_t budget_bytes_;
    std::uint64_t resident_bytes_{0};
    std::uint64_t eviction_events_{0};
    std::uint64_t preload_hits_{0};

    [[nodiscard]] bool portal_reaches_sector(std::uint32_t sector_id, const ObserverPose& obs) const noexcept;
};

} // namespace pra::ai::stream

#endif // PRA_AI_STREAM_HPP
