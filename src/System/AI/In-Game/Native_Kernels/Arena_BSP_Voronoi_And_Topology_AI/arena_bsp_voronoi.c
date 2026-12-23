/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "arena_bsp_voronoi.h"

#include <ctype.h>
#include <math.h>
#include <string.h>

uint64_t pra_ai_arena_xorshift64(uint64_t *state) {
    uint64_t x = (state != NULL && *state != 0ull) ? *state : 0x2545F4914F6CDD1Dull;
    x ^= x >> 12;
    x ^= x << 25;
    x ^= x >> 27;
    if (state != NULL) *state = x;
    return x * 2685821657736338717ull;
}

static double pra_rand_unit(uint64_t *state) {
    uint64_t v = pra_ai_arena_xorshift64(state) >> 11;
    return (double)v / 9007199254740992.0;
}

static void pra_bsp_split(
    PraAiRect2D rect,
    double min_room_ft,
    uint32_t depth,
    uint64_t *rng,
    PraAiBspPlan *plan
) {
    if (plan->room_count >= PRA_AI_ARENA_MAX_ROOMS) return;

    bool can_split_x = rect.w >= min_room_ft * 2.2;
    bool can_split_y = rect.h >= min_room_ft * 2.2;

    if (depth == 0u || (!can_split_x && !can_split_y) || plan->room_count + 1u >= PRA_AI_ARENA_MAX_ROOMS) {
        double pad = min_room_ft * 0.08;
        PraAiRect2D room;
        room.x = rect.x + pad;
        room.y = rect.y + pad;
        room.w = rect.w - pad * 2.0;
        room.h = rect.h - pad * 2.0;
        if (room.w > 2.0 && room.h > 2.0) {
            plan->rooms[plan->room_count++] = room;
            plan->total_room_area_ft2 += room.w * room.h;
        }
        return;
    }

    bool split_vertical;
    if (can_split_x && can_split_y) {
        split_vertical = (rect.w > rect.h * 1.15) ? true : ((rect.h > rect.w * 1.15) ? false : (pra_rand_unit(rng) < 0.5));
    } else {
        split_vertical = can_split_x;
    }

    double frac = 0.35 + pra_rand_unit(rng) * 0.30;
    if (split_vertical) {
        double cut = rect.w * frac;
        if (cut < min_room_ft) cut = min_room_ft;
        if (rect.w - cut < min_room_ft) cut = rect.w - min_room_ft;
        PraAiRect2D left = {rect.x, rect.y, cut, rect.h};
        PraAiRect2D right = {rect.x + cut, rect.y, rect.w - cut, rect.h};
        pra_bsp_split(left, min_room_ft, depth - 1u, rng, plan);
        pra_bsp_split(right, min_room_ft, depth - 1u, rng, plan);
    } else {
        double cut = rect.h * frac;
        if (cut < min_room_ft) cut = min_room_ft;
        if (rect.h - cut < min_room_ft) cut = rect.h - min_room_ft;
        PraAiRect2D top = {rect.x, rect.y, rect.w, cut};
        PraAiRect2D bottom = {rect.x, rect.y + cut, rect.w, rect.h - cut};
        pra_bsp_split(top, min_room_ft, depth - 1u, rng, plan);
        pra_bsp_split(bottom, min_room_ft, depth - 1u, rng, plan);
    }
}

PraAiBspPlan pra_ai_arena_generate_bsp(
    double arena_w_ft,
    double arena_h_ft,
    double min_room_ft,
    uint32_t max_depth,
    uint64_t seed
) {
    PraAiBspPlan plan;
    memset(&plan, 0, sizeof(plan));
    if (!isfinite(arena_w_ft) || !isfinite(arena_h_ft) || arena_w_ft <= 0.0 || arena_h_ft <= 0.0) {
        return plan;
    }
    double min_r = (isfinite(min_room_ft) && min_room_ft >= 8.0) ? min_room_ft : 24.0;
    uint32_t depth = max_depth > 5u ? 5u : max_depth;
    uint64_t rng = seed != 0ull ? seed : 0x517CC1B727220A95ull;
    PraAiRect2D root = {0.0, 0.0, arena_w_ft, arena_h_ft};
    pra_bsp_split(root, min_r, depth, &rng, &plan);
    plan.coverage_ratio = plan.total_room_area_ft2 / (arena_w_ft * arena_h_ft);
    return plan;
}

uint32_t pra_ai_arena_lloyd_voronoi(
    PraAiPoint2D *seeds,
    uint32_t seed_count,
    double arena_w_ft,
    double arena_h_ft,
    uint32_t grid_res,
    uint32_t iterations
) {
    if (seeds == NULL || seed_count == 0u || seed_count > PRA_AI_ARENA_MAX_SEEDS) return 0u;
    if (!isfinite(arena_w_ft) || !isfinite(arena_h_ft) || arena_w_ft <= 0.0 || arena_h_ft <= 0.0) return 0u;

    uint32_t res = grid_res < 8u ? 8u : (grid_res > 48u ? 48u : grid_res);
    uint32_t iters = iterations > 16u ? 16u : iterations;

    double sum_x[PRA_AI_ARENA_MAX_SEEDS];
    double sum_y[PRA_AI_ARENA_MAX_SEEDS];
    uint32_t counts[PRA_AI_ARENA_MAX_SEEDS];

    for (uint32_t it = 0u; it < iters; ++it) {
        memset(sum_x, 0, sizeof(sum_x));
        memset(sum_y, 0, sizeof(sum_y));
        memset(counts, 0, sizeof(counts));

        for (uint32_t gy = 0u; gy < res; ++gy) {
            double py = ((double)gy + 0.5) * arena_h_ft / (double)res;
            for (uint32_t gx = 0u; gx < res; ++gx) {
                double px = ((double)gx + 0.5) * arena_w_ft / (double)res;
                uint32_t best = 0u;
                double best_d2 = 1e300;
                for (uint32_t s = 0u; s < seed_count; ++s) {
                    double dx = px - seeds[s].x;
                    double dy = py - seeds[s].y;
                    double d2 = dx * dx + dy * dy;
                    if (d2 < best_d2) {
                        best_d2 = d2;
                        best = s;
                    }
                }
                sum_x[best] += px;
                sum_y[best] += py;
                counts[best] += 1u;
            }
        }

        for (uint32_t s = 0u; s < seed_count; ++s) {
            if (counts[s] > 0u) {
                seeds[s].x = sum_x[s] / (double)counts[s];
                seeds[s].y = sum_y[s] / (double)counts[s];
            }
        }
    }
    return iters;
}

PraAiTopologyAudit pra_ai_arena_audit_topology(
    PraAiArenaTopologyMode mode,
    double corridor_width_ft,
    double ceiling_height_ft,
    double river_start_y_ft,
    double river_end_y_ft,
    double bridge_start_y_ft,
    double bridge_end_y_ft
) {
    PraAiTopologyAudit a = {false, false, true, true, 0.0};
    a.path_width_ok = isfinite(corridor_width_ft) && corridor_width_ft >= PRA_AI_ARENA_MIN_PATH_FT;

    if (mode == PRA_AI_TOPO_TUNNEL_PATH) {
        a.arch_clearance_ok = isfinite(ceiling_height_ft) && ceiling_height_ft >= PRA_AI_ARENA_MIN_ARCH_FT;
    }

    if (mode == PRA_AI_TOPO_BRIDGE_CONNECTOR || mode == PRA_AI_TOPO_DUAL_HYBRID) {
        if (isfinite(river_start_y_ft) && isfinite(river_end_y_ft)
            && isfinite(bridge_start_y_ft) && isfinite(bridge_end_y_ft)
            && river_end_y_ft > river_start_y_ft) {
            a.bridge_length_ft = bridge_end_y_ft - bridge_start_y_ft;
            a.bridge_span_ok = (bridge_start_y_ft <= river_start_y_ft)
                && (bridge_end_y_ft >= river_end_y_ft)
                && (a.bridge_length_ft > 0.0);
        } else {
            a.bridge_span_ok = false;
        }
    }

    a.valid = a.path_width_ok && a.bridge_span_ok && a.arch_clearance_ok;
    return a;
}

static bool pra_contains_ci(const char *haystack, const char *needle) {
    size_t nlen = strlen(needle);
    size_t hlen = strlen(haystack);
    if (nlen == 0u || nlen > hlen) return false;
    for (size_t i = 0u; i + nlen <= hlen; ++i) {
        bool match = true;
        for (size_t j = 0u; j < nlen; ++j) {
            int hc = tolower((unsigned char)haystack[i + j]);
            int nc = tolower((unsigned char)needle[j]);
            if (hc != nc) {
                match = false;
                break;
            }
        }
        if (match) return true;
    }
    return false;
}

bool pra_ai_arena_inspiration_country_allowed(const char *country_name) {
    if (country_name == NULL || country_name[0] == '\0') return false;
    static const char *const kBlocked[6] = {
        "iran",
        "russia",
        "russian federation",
        "north korea",
        "dprk",
        "saudi arabia"
    };
    for (size_t i = 0u; i < 6u; ++i) {
        if (pra_contains_ci(country_name, kBlocked[i])) {
            return false;
        }
    }
    return true;
}
