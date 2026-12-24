/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Arena Spatial Discovery & Predictive Preloader AI (C11 Implementation)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Arena_Spatial_Discovery_And_Preloader_AI
 */

#include "spatial_preloader.h"

#include <math.h>
#include <string.h>

static uint64_t pra_stream_part1by1(uint32_t n) {
    uint64_t x = (uint64_t)n & 0x00000000FFFFFFFFULL;
    x = (x | (x << 16)) & 0x0000FFFF0000FFFFULL;
    x = (x | (x << 8))  & 0x00FF00FF00FF00FFULL;
    x = (x | (x << 4))  & 0x0F0F0F0F0F0F0F0FULL;
    x = (x | (x << 2))  & 0x3333333333333333ULL;
    x = (x | (x << 1))  & 0x5555555555555555ULL;
    return x;
}

static uint32_t pra_stream_compact1by1(uint64_t x) {
    x &= 0x5555555555555555ULL;
    x = (x | (x >> 1))  & 0x3333333333333333ULL;
    x = (x | (x >> 2))  & 0x0F0F0F0F0F0F0F0FULL;
    x = (x | (x >> 4))  & 0x00FF00FF00FF00FFULL;
    x = (x | (x >> 8))  & 0x0000FFFF0000FFFFULL;
    x = (x | (x >> 16)) & 0x00000000FFFFFFFFULL;
    return (uint32_t)x;
}

uint64_t pra_ai_stream_morton_encode(uint32_t gx, uint32_t gy) {
    return pra_stream_part1by1(gx) | (pra_stream_part1by1(gy) << 1);
}

void pra_ai_stream_morton_decode(uint64_t code, uint32_t *out_gx, uint32_t *out_gy) {
    if (out_gx != NULL) {
        *out_gx = pra_stream_compact1by1(code);
    }
    if (out_gy != NULL) {
        *out_gy = pra_stream_compact1by1(code >> 1);
    }
}

void pra_ai_stream_init(pra_ai_stream_engine_t *eng, uint64_t budget_bytes) {
    if (eng == NULL) {
        return;
    }
    memset(eng, 0, sizeof(*eng));
    eng->budget_bytes = (budget_bytes > 0ULL) ? budget_bytes : PRA_AI_STREAM_DEFAULT_BUDGET_B;
}

int pra_ai_stream_register_sector(pra_ai_stream_engine_t *eng,
                                  uint32_t sector_id,
                                  uint32_t level_index,
                                  pra_ai_stream_aabb_t bounds,
                                  uint64_t byte_footprint,
                                  uint8_t pin_level_zero) {
    if (eng == NULL || eng->sector_count >= PRA_AI_STREAM_MAX_SECTORS) {
        return -1;
    }
    if (bounds.max_x < bounds.min_x || bounds.max_y < bounds.min_y) {
        return -2;
    }
    for (size_t i = 0U; i < eng->sector_count; ++i) {
        if (eng->sectors[i].sector_id == sector_id) {
            return -3;
        }
    }

    pra_ai_stream_sector_t *s = &eng->sectors[eng->sector_count];
    memset(s, 0, sizeof(*s));
    s->sector_id      = sector_id;
    s->level_index    = level_index;
    s->bounds         = bounds;
    s->resident_bytes = byte_footprint;

    double cx = 0.5 * (bounds.min_x + bounds.max_x);
    double cy = 0.5 * (bounds.min_y + bounds.max_y);
    uint32_t gx = (cx >= -32768.0) ? (uint32_t)(cx + 32768.0) : 0U;
    uint32_t gy = (cy >= -32768.0) ? (uint32_t)(cy + 32768.0) : 0U;
    s->morton_key = pra_ai_stream_morton_encode(gx, gy);

    if (pin_level_zero != 0U && level_index == 0U) {
        s->state = PRA_AI_STREAM_PINNED;
        eng->resident_bytes += byte_footprint;
    } else {
        s->state = PRA_AI_STREAM_UNLOADED;
    }

    eng->sector_count += 1U;
    return 0;
}

int pra_ai_stream_register_portal(pra_ai_stream_engine_t *eng,
                                  const pra_ai_stream_portal_t *portal) {
    if (eng == NULL || portal == NULL || eng->portal_count >= PRA_AI_STREAM_MAX_PORTALS) {
        return -1;
    }
    eng->portals[eng->portal_count] = *portal;
    eng->portal_count += 1U;
    return 0;
}

double pra_ai_stream_aabb_distance(const pra_ai_stream_aabb_t *box, double px, double py) {
    if (box == NULL) {
        return 1e9;
    }
    double dx = 0.0;
    double dy = 0.0;
    if (px < box->min_x) {
        dx = box->min_x - px;
    } else if (px > box->max_x) {
        dx = px - box->max_x;
    }
    if (py < box->min_y) {
        dy = box->min_y - py;
    } else if (py > box->max_y) {
        dy = py - box->max_y;
    }
    return sqrt((dx * dx) + (dy * dy));
}

int pra_ai_stream_aabb_in_frustum(const pra_ai_stream_aabb_t *box,
                                  const pra_ai_stream_observer_t *obs) {
    if (box == NULL || obs == NULL) {
        return 0;
    }
    double dist = pra_ai_stream_aabb_distance(box, obs->x, obs->y);
    if (dist <= 1e-6) {
        return 1;
    }
    if (dist > obs->max_view_dist) {
        return 0;
    }

    double fx = cos(obs->heading_rad);
    double fy = sin(obs->heading_rad);
    double half_fov = 0.5 * obs->fov_rad;
    double cos_limit = cos(half_fov);

    double corners[4][2] = {
        { box->min_x, box->min_y },
        { box->max_x, box->min_y },
        { box->max_x, box->max_y },
        { box->min_x, box->max_y }
    };

    for (int i = 0; i < 4; ++i) {
        double vx = corners[i][0] - obs->x;
        double vy = corners[i][1] - obs->y;
        double len = sqrt((vx * vx) + (vy * vy));
        if (len <= 1e-6) {
            return 1;
        }
        double dot = ((vx * fx) + (vy * fy)) / len;
        if (dot >= cos_limit && len <= obs->max_view_dist * 1.25) {
            return 1;
        }
    }

    double cx = 0.5 * (box->min_x + box->max_x) - obs->x;
    double cy = 0.5 * (box->min_y + box->max_y) - obs->y;
    double clen = sqrt((cx * cx) + (cy * cy));
    if (clen > 1e-6) {
        double cdot = ((cx * fx) + (cy * fy)) / clen;
        if (cdot >= cos_limit) {
            return 1;
        }
    }
    return 0;
}

int pra_ai_stream_portal_visible(const pra_ai_stream_portal_t *portal,
                                 const pra_ai_stream_observer_t *obs) {
    if (portal == NULL || obs == NULL || portal->is_open == 0U) {
        return 0;
    }
    double mx = 0.5 * (portal->ax + portal->bx);
    double my = 0.5 * (portal->ay + portal->by);
    double dx = mx - obs->x;
    double dy = my - obs->y;
    double dist = sqrt((dx * dx) + (dy * dy));
    if (dist > obs->max_view_dist) {
        return 0;
    }
    if (dist <= 4.0) {
        return 1;
    }
    double fx = cos(obs->heading_rad);
    double fy = sin(obs->heading_rad);
    double dot = ((dx * fx) + (dy * fy)) / dist;
    return (dot >= cos(0.55 * obs->fov_rad)) ? 1 : 0;
}

double pra_ai_stream_score_sector(const pra_ai_stream_sector_t *sec,
                                  const pra_ai_stream_observer_t *obs,
                                  uint8_t portal_reachable) {
    if (sec == NULL || obs == NULL) {
        return 0.0;
    }
    if (sec->level_index != obs->current_level) {
        return (sec->state == PRA_AI_STREAM_PINNED) ? 10.0 : 0.01;
    }

    double d_now = pra_ai_stream_aabb_distance(&sec->bounds, obs->x, obs->y);
    double px = obs->x + (obs->vx * obs->lookahead_sec);
    double py = obs->y + (obs->vy * obs->lookahead_sec);
    double d_future = pra_ai_stream_aabb_distance(&sec->bounds, px, py);

    double scale = (obs->max_view_dist > 10.0) ? obs->max_view_dist : 100.0;
    double proximity_term = exp(-d_now / (0.45 * scale));
    double predictive_term = exp(-d_future / (0.35 * scale));

    double cx = 0.5 * (sec->bounds.min_x + sec->bounds.max_x) - obs->x;
    double cy = 0.5 * (sec->bounds.min_y + sec->bounds.max_y) - obs->y;
    double clen = sqrt((cx * cx) + (cy * cy));
    double heading_bonus = 0.5;
    if (clen > 1e-6) {
        double align = ((cx * cos(obs->heading_rad)) + (cy * sin(obs->heading_rad))) / clen;
        heading_bonus = 0.5 + (0.5 * align);
    }

    double portal_bonus = (portal_reachable != 0U) ? 1.35 : 1.0;
    double pin_bonus = (sec->state == PRA_AI_STREAM_PINNED) ? 2.0 : 1.0;
    return ((0.45 * proximity_term) + (0.40 * predictive_term) + (0.15 * heading_bonus))
           * portal_bonus * pin_bonus * 100.0;
}

static uint8_t pra_stream_is_portal_target(const pra_ai_stream_engine_t *eng,
                                           uint32_t sector_id,
                                           const pra_ai_stream_observer_t *obs) {
    for (size_t i = 0U; i < eng->portal_count; ++i) {
        const pra_ai_stream_portal_t *p = &eng->portals[i];
        if ((p->to_sector == sector_id || p->from_sector == sector_id) &&
            pra_ai_stream_portal_visible(p, obs)) {
            return 1U;
        }
    }
    return 0U;
}

int pra_ai_stream_step(pra_ai_stream_engine_t *eng,
                       const pra_ai_stream_observer_t *obs,
                       size_t max_loads_per_tick,
                       pra_ai_stream_plan_t *out_plan) {
    if (eng == NULL || obs == NULL || out_plan == NULL) {
        return -1;
    }
    memset(out_plan, 0, sizeof(*out_plan));

    size_t candidates[PRA_AI_STREAM_MAX_SECTORS];
    size_t candidate_count = 0U;

    for (size_t i = 0U; i < eng->sector_count; ++i) {
        pra_ai_stream_sector_t *s = &eng->sectors[i];
        uint8_t portal_ok = pra_stream_is_portal_target(eng, s->sector_id, obs);
        int vis = (s->level_index == obs->current_level) &&
                  (pra_ai_stream_aabb_in_frustum(&s->bounds, obs) || portal_ok != 0U);
        s->visible_now = vis ? 1U : 0U;

        if (vis) {
            out_plan->visible_count += 1U;
            s->last_touch_tick = obs->tick;
            if (pra_ai_stream_aabb_distance(&s->bounds, obs->x, obs->y) <= 24.0) {
                s->discovered = 1U;
            }
        }
        if (s->discovered != 0U) {
            out_plan->discovered_count += 1U;
        }

        s->priority_score = pra_ai_stream_score_sector(s, obs, portal_ok);
        if (s->state == PRA_AI_STREAM_UNLOADED && s->priority_score >= 38.0) {
            candidates[candidate_count++] = i;
        }
    }

    /* Insertion sort candidates descending by priority_score */
    for (size_t i = 1U; i < candidate_count; ++i) {
        size_t key = candidates[i];
        double key_score = eng->sectors[key].priority_score;
        size_t j = i;
        while (j > 0U && eng->sectors[candidates[j - 1U]].priority_score < key_score) {
            candidates[j] = candidates[j - 1U];
            --j;
        }
        candidates[j] = key;
    }

    size_t load_cap = (max_loads_per_tick > 0U) ? max_loads_per_tick : 2U;
    for (size_t c = 0U; c < candidate_count && out_plan->load_count < load_cap; ++c) {
        pra_ai_stream_sector_t *target = &eng->sectors[candidates[c]];

        /* Evict LRU unpinned non-visible sectors until target fits budget */
        while ((eng->resident_bytes + target->resident_bytes) > eng->budget_bytes) {
            size_t victim = PRA_AI_STREAM_MAX_SECTORS;
            uint64_t oldest_tick = UINT64_MAX;
            double lowest_score = 1e18;

            for (size_t k = 0U; k < eng->sector_count; ++k) {
                const pra_ai_stream_sector_t *cand = &eng->sectors[k];
                if (cand->state != PRA_AI_STREAM_RESIDENT || cand->visible_now != 0U) {
                    continue;
                }
                if (cand->last_touch_tick < oldest_tick ||
                    (cand->last_touch_tick == oldest_tick && cand->priority_score < lowest_score)) {
                    oldest_tick = cand->last_touch_tick;
                    lowest_score = cand->priority_score;
                    victim = k;
                }
            }

            if (victim == PRA_AI_STREAM_MAX_SECTORS) {
                break;
            }
            pra_ai_stream_sector_t *v = &eng->sectors[victim];
            v->state = PRA_AI_STREAM_UNLOADED;
            if (eng->resident_bytes >= v->resident_bytes) {
                eng->resident_bytes -= v->resident_bytes;
            } else {
                eng->resident_bytes = 0ULL;
            }
            eng->eviction_events += 1ULL;
            if (out_plan->evict_count < PRA_AI_STREAM_MAX_SECTORS) {
                out_plan->evict_ids[out_plan->evict_count++] = v->sector_id;
            }
        }

        if ((eng->resident_bytes + target->resident_bytes) <= eng->budget_bytes) {
            target->state = PRA_AI_STREAM_RESIDENT;
            target->last_touch_tick = obs->tick;
            eng->resident_bytes += target->resident_bytes;
            eng->preload_hits += 1ULL;
            out_plan->load_ids[out_plan->load_count++] = target->sector_id;
        }
    }

    out_plan->projected_bytes = eng->resident_bytes;
    return 0;
}

double pra_ai_stream_discovery_ratio(const pra_ai_stream_engine_t *eng, uint32_t level_index) {
    if (eng == NULL) {
        return 0.0;
    }
    size_t total = 0U;
    size_t found = 0U;
    for (size_t i = 0U; i < eng->sector_count; ++i) {
        if (eng->sectors[i].level_index == level_index) {
            total += 1U;
            if (eng->sectors[i].discovered != 0U) {
                found += 1U;
            }
        }
    }
    return (total > 0U) ? ((double)found / (double)total) : 0.0;
}
