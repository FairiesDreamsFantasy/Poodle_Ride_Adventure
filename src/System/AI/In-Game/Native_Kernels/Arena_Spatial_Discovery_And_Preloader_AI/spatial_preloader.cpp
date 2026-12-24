// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Arena Spatial Discovery & Predictive Preloader AI (C++20 Implementation)

#include "spatial_preloader.hpp"

#include <algorithm>
#include <cmath>
#include <limits>

namespace pra::ai::stream {

namespace {

constexpr std::uint64_t part1by1(std::uint32_t n) noexcept {
    std::uint64_t x = static_cast<std::uint64_t>(n) & 0x00000000FFFFFFFFULL;
    x = (x | (x << 16)) & 0x0000FFFF0000FFFFULL;
    x = (x | (x << 8))  & 0x00FF00FF00FF00FFULL;
    x = (x | (x << 4))  & 0x0F0F0F0F0F0F0F0FULL;
    x = (x | (x << 2))  & 0x3333333333333333ULL;
    x = (x | (x << 1))  & 0x5555555555555555ULL;
    return x;
}

constexpr std::uint32_t compact1by1(std::uint64_t x) noexcept {
    x &= 0x5555555555555555ULL;
    x = (x | (x >> 1))  & 0x3333333333333333ULL;
    x = (x | (x >> 2))  & 0x0F0F0F0F0F0F0F0FULL;
    x = (x | (x >> 4))  & 0x00FF00FF00FF00FFULL;
    x = (x | (x >> 8))  & 0x0000FFFF0000FFFFULL;
    x = (x | (x >> 16)) & 0x00000000FFFFFFFFULL;
    return static_cast<std::uint32_t>(x);
}

} // namespace

double Aabb2D::distance_to(double px, double py) const noexcept {
    double dx = 0.0;
    double dy = 0.0;
    if (px < min_x) {
        dx = min_x - px;
    } else if (px > max_x) {
        dx = px - max_x;
    }
    if (py < min_y) {
        dy = min_y - py;
    } else if (py > max_y) {
        dy = py - max_y;
    }
    return std::sqrt((dx * dx) + (dy * dy));
}

SpatialPreloaderEngine::SpatialPreloaderEngine(std::uint64_t budget_bytes) noexcept
    : budget_bytes_(budget_bytes > 0ULL ? budget_bytes : kDefaultBudgetBytes) {}

std::uint64_t SpatialPreloaderEngine::morton_encode(std::uint32_t gx, std::uint32_t gy) noexcept {
    return part1by1(gx) | (part1by1(gy) << 1U);
}

void SpatialPreloaderEngine::morton_decode(std::uint64_t code, std::uint32_t& gx, std::uint32_t& gy) noexcept {
    gx = compact1by1(code);
    gy = compact1by1(code >> 1U);
}

bool SpatialPreloaderEngine::register_sector(std::uint32_t sector_id,
                                             std::uint32_t level_index,
                                             const Aabb2D& bounds,
                                             std::uint64_t footprint_bytes,
                                             bool pin_level_zero) {
    if (bounds.max_x < bounds.min_x || bounds.max_y < bounds.min_y) {
        return false;
    }
    for (const auto& s : sectors_) {
        if (s.sector_id == sector_id) {
            return false;
        }
    }

    SectorRecord rec{};
    rec.sector_id = sector_id;
    rec.level_index = level_index;
    rec.bounds = bounds;
    rec.footprint_bytes = footprint_bytes;

    const double cx = bounds.center_x();
    const double cy = bounds.center_y();
    const auto gx = cx >= -32768.0 ? static_cast<std::uint32_t>(cx + 32768.0) : 0U;
    const auto gy = cy >= -32768.0 ? static_cast<std::uint32_t>(cy + 32768.0) : 0U;
    rec.morton_key = morton_encode(gx, gy);

    if (pin_level_zero && level_index == 0U) {
        rec.state = SectorState::Pinned;
        resident_bytes_ += footprint_bytes;
    }
    sectors_.push_back(rec);
    return true;
}

void SpatialPreloaderEngine::register_portal(const PortalAperture& portal) {
    portals_.push_back(portal);
}

bool SpatialPreloaderEngine::is_in_frustum(const Aabb2D& bounds, const ObserverPose& obs) const noexcept {
    const double dist = bounds.distance_to(obs.x, obs.y);
    if (dist <= 1e-6) {
        return true;
    }
    if (dist > obs.max_view_dist) {
        return false;
    }

    const double fx = std::cos(obs.heading_rad);
    const double fy = std::sin(obs.heading_rad);
    const double cos_limit = std::cos(0.5 * obs.fov_rad);

    const double corners[4][2] = {
        { bounds.min_x, bounds.min_y },
        { bounds.max_x, bounds.min_y },
        { bounds.max_x, bounds.max_y },
        { bounds.min_x, bounds.max_y }
    };

    for (const auto& c : corners) {
        const double vx = c[0] - obs.x;
        const double vy = c[1] - obs.y;
        const double len = std::sqrt((vx * vx) + (vy * vy));
        if (len <= 1e-6) {
            return true;
        }
        const double dot = ((vx * fx) + (vy * fy)) / len;
        if (dot >= cos_limit && len <= obs.max_view_dist * 1.25) {
            return true;
        }
    }

    const double cx = bounds.center_x() - obs.x;
    const double cy = bounds.center_y() - obs.y;
    const double clen = std::sqrt((cx * cx) + (cy * cy));
    return (clen > 1e-6) && ((((cx * fx) + (cy * fy)) / clen) >= cos_limit);
}

bool SpatialPreloaderEngine::is_portal_visible(const PortalAperture& portal, const ObserverPose& obs) const noexcept {
    if (!portal.is_open) {
        return false;
    }
    const double mx = 0.5 * (portal.ax + portal.bx);
    const double my = 0.5 * (portal.ay + portal.by);
    const double dx = mx - obs.x;
    const double dy = my - obs.y;
    const double dist = std::sqrt((dx * dx) + (dy * dy));
    if (dist > obs.max_view_dist) {
        return false;
    }
    if (dist <= 4.0) {
        return true;
    }
    const double dot = ((dx * std::cos(obs.heading_rad)) + (dy * std::sin(obs.heading_rad))) / dist;
    return dot >= std::cos(0.55 * obs.fov_rad);
}

bool SpatialPreloaderEngine::portal_reaches_sector(std::uint32_t sector_id, const ObserverPose& obs) const noexcept {
    for (const auto& p : portals_) {
        if ((p.to_sector == sector_id || p.from_sector == sector_id) && is_portal_visible(p, obs)) {
            return true;
        }
    }
    return false;
}

double SpatialPreloaderEngine::score_sector(const SectorRecord& sec,
                                            const ObserverPose& obs,
                                            bool portal_reachable) const noexcept {
    if (sec.level_index != obs.current_level) {
        return sec.state == SectorState::Pinned ? 10.0 : 0.01;
    }

    const double d_now = sec.bounds.distance_to(obs.x, obs.y);
    const double d_future = sec.bounds.distance_to(obs.x + (obs.vx * obs.lookahead_sec),
                                                   obs.y + (obs.vy * obs.lookahead_sec));
    const double scale = obs.max_view_dist > 10.0 ? obs.max_view_dist : 100.0;
    const double proximity_term = std::exp(-d_now / (0.45 * scale));
    const double predictive_term = std::exp(-d_future / (0.35 * scale));

    const double cx = sec.bounds.center_x() - obs.x;
    const double cy = sec.bounds.center_y() - obs.y;
    const double clen = std::sqrt((cx * cx) + (cy * cy));
    double heading_bonus = 0.5;
    if (clen > 1e-6) {
        const double align = ((cx * std::cos(obs.heading_rad)) + (cy * std::sin(obs.heading_rad))) / clen;
        heading_bonus = 0.5 + (0.5 * align);
    }

    const double portal_bonus = portal_reachable ? 1.35 : 1.0;
    const double pin_bonus = (sec.state == SectorState::Pinned) ? 2.0 : 1.0;
    return ((0.45 * proximity_term) + (0.40 * predictive_term) + (0.15 * heading_bonus))
           * portal_bonus * pin_bonus * 100.0;
}

StreamPlan SpatialPreloaderEngine::step(const ObserverPose& obs, std::size_t max_loads_per_tick) {
    StreamPlan plan{};
    std::vector<std::size_t> candidates;
    candidates.reserve(sectors_.size());

    for (std::size_t i = 0; i < sectors_.size(); ++i) {
        auto& s = sectors_[i];
        const bool portal_ok = portal_reaches_sector(s.sector_id, obs);
        const bool vis = (s.level_index == obs.current_level) && (is_in_frustum(s.bounds, obs) || portal_ok);
        s.visible_now = vis;

        if (vis) {
            plan.visible_count += 1U;
            s.last_touch_tick = obs.tick;
            if (s.bounds.distance_to(obs.x, obs.y) <= 24.0) {
                s.discovered = true;
            }
        }
        if (s.discovered) {
            plan.discovered_count += 1U;
        }
        s.priority_score = score_sector(s, obs, portal_ok);
        if (s.state == SectorState::Unloaded && s.priority_score >= 38.0) {
            candidates.push_back(i);
        }
    }

    std::sort(candidates.begin(), candidates.end(), [this](std::size_t a, std::size_t b) {
        return sectors_[a].priority_score > sectors_[b].priority_score;
    });

    const std::size_t load_cap = max_loads_per_tick > 0 ? max_loads_per_tick : 2U;
    for (std::size_t idx : candidates) {
        if (plan.load_ids.size() >= load_cap) {
            break;
        }
        auto& target = sectors_[idx];
        while ((resident_bytes_ + target.footprint_bytes) > budget_bytes_) {
            std::size_t victim = sectors_.size();
            std::uint64_t oldest_tick = std::numeric_limits<std::uint64_t>::max();
            double lowest_score = 1e18;

            for (std::size_t k = 0; k < sectors_.size(); ++k) {
                const auto& cand = sectors_[k];
                if (cand.state != SectorState::Resident || cand.visible_now) {
                    continue;
                }
                if (cand.last_touch_tick < oldest_tick ||
                    (cand.last_touch_tick == oldest_tick && cand.priority_score < lowest_score)) {
                    oldest_tick = cand.last_touch_tick;
                    lowest_score = cand.priority_score;
                    victim = k;
                }
            }
            if (victim == sectors_.size()) {
                break;
            }
            auto& v = sectors_[victim];
            v.state = SectorState::Unloaded;
            resident_bytes_ = (resident_bytes_ >= v.footprint_bytes) ? (resident_bytes_ - v.footprint_bytes) : 0ULL;
            eviction_events_ += 1ULL;
            plan.evict_ids.push_back(v.sector_id);
        }

        if ((resident_bytes_ + target.footprint_bytes) <= budget_bytes_) {
            target.state = SectorState::Resident;
            target.last_touch_tick = obs.tick;
            resident_bytes_ += target.footprint_bytes;
            preload_hits_ += 1ULL;
            plan.load_ids.push_back(target.sector_id);
        }
    }

    plan.projected_bytes = resident_bytes_;
    return plan;
}

double SpatialPreloaderEngine::discovery_ratio(std::uint32_t level_index) const noexcept {
    std::size_t total = 0;
    std::size_t found = 0;
    for (const auto& s : sectors_) {
        if (s.level_index == level_index) {
            total += 1U;
            if (s.discovered) {
                found += 1U;
            }
        }
    }
    return total > 0 ? static_cast<double>(found) / static_cast<double>(total) : 0.0;
}

} // namespace pra::ai::stream
