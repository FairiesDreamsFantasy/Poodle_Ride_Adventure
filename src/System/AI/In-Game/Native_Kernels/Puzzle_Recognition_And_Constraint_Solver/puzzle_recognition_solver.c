/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "puzzle_recognition_solver.h"

#include <math.h>
#include <string.h>

static uint32_t pra_popcount16(uint16_t x) {
    uint32_t c = 0u;
    while (x != 0u) {
        c += (uint32_t)(x & 1u);
        x = (uint16_t)(x >> 1u);
    }
    return c;
}

static uint32_t pra_popcount64(uint64_t x) {
    uint32_t c = 0u;
    while (x != 0ull) {
        c += (uint32_t)(x & 1ull);
        x >>= 1u;
    }
    return c;
}

static bool pra_relation_satisfied(uint8_t val_a, uint8_t val_b, uint8_t relation) {
    if (relation == 0u) return val_a != val_b;
    if (relation == 1u) return val_a < val_b;
    if (relation == 2u) {
        int32_t d = (int32_t)val_a - (int32_t)val_b;
        return d == 1 || d == -1;
    }
    return val_a != val_b;
}

static bool pra_revise_arc(
    uint16_t *dom_a,
    uint16_t dom_b,
    uint8_t relation,
    bool reversed,
    uint32_t *pruned
) {
    uint16_t original = *dom_a;
    uint16_t kept = 0u;
    for (uint8_t va = 0u; va < 16u; ++va) {
        if (((original >> va) & 1u) == 0u) continue;
        bool supported = false;
        for (uint8_t vb = 0u; vb < 16u; ++vb) {
            if (((dom_b >> vb) & 1u) == 0u) continue;
            bool ok = reversed
                ? pra_relation_satisfied(vb, va, relation)
                : pra_relation_satisfied(va, vb, relation);
            if (ok) {
                supported = true;
                break;
            }
        }
        if (supported) {
            kept = (uint16_t)(kept | (uint16_t)(1u << va));
        } else if (pruned != NULL) {
            *pruned += 1u;
        }
    }
    *dom_a = kept;
    return kept != original;
}

void pra_ai_puzzle_csp_init(PraAiCspProblem *prob, uint32_t var_count, uint16_t initial_domain_mask) {
    if (prob == NULL) return;
    memset(prob, 0, sizeof(*prob));
    if (var_count > PRA_AI_PUZZLE_MAX_VARS) {
        var_count = PRA_AI_PUZZLE_MAX_VARS;
    }
    prob->var_count = var_count;
    for (uint32_t i = 0u; i < var_count; ++i) {
        prob->domains[i] = initial_domain_mask;
    }
}

bool pra_ai_puzzle_csp_add_edge(PraAiCspProblem *prob, uint8_t var_a, uint8_t var_b, uint8_t relation) {
    if (prob == NULL || prob->edge_count >= PRA_AI_PUZZLE_MAX_EDGES) return false;
    if (var_a >= prob->var_count || var_b >= prob->var_count || var_a == var_b) return false;
    PraAiCspEdge e = {var_a, var_b, relation};
    prob->edges[prob->edge_count++] = e;
    return true;
}

bool pra_ai_puzzle_csp_ac3(PraAiCspProblem *prob, uint32_t *out_iterations, uint32_t *out_pruned) {
    if (prob == NULL) return false;
    uint32_t iters = 0u;
    uint32_t pruned = 0u;
    bool changed = true;

    while (changed && iters < 256u) {
        changed = false;
        iters += 1u;
        for (uint32_t i = 0u; i < prob->edge_count; ++i) {
            PraAiCspEdge e = prob->edges[i];
            if (pra_revise_arc(&prob->domains[e.var_a], prob->domains[e.var_b], e.relation, false, &pruned)) {
                changed = true;
                if (prob->domains[e.var_a] == 0u) {
                    if (out_iterations) *out_iterations = iters;
                    if (out_pruned) *out_pruned = pruned;
                    return false;
                }
            }
            if (pra_revise_arc(&prob->domains[e.var_b], prob->domains[e.var_a], e.relation, true, &pruned)) {
                changed = true;
                if (prob->domains[e.var_b] == 0u) {
                    if (out_iterations) *out_iterations = iters;
                    if (out_pruned) *out_pruned = pruned;
                    return false;
                }
            }
        }
    }
    if (out_iterations) *out_iterations = iters;
    if (out_pruned) *out_pruned = pruned;
    return true;
}

static bool pra_csp_backtrack(PraAiCspProblem prob, PraAiCspResult *res, uint32_t depth) {
    if (depth > PRA_AI_PUZZLE_MAX_VARS) return false;
    uint32_t iters = 0u;
    uint32_t pruned = 0u;
    if (!pra_ai_puzzle_csp_ac3(&prob, &iters, &pruned)) {
        res->iterations += iters;
        res->pruned_values += pruned;
        return false;
    }
    res->iterations += iters;
    res->pruned_values += pruned;

    int32_t best_var = -1;
    uint32_t best_size = 99u;
    for (uint32_t i = 0u; i < prob.var_count; ++i) {
        uint32_t sz = pra_popcount16(prob.domains[i]);
        if (sz == 0u) return false;
        if (sz > 1u && sz < best_size) {
            best_size = sz;
            best_var = (int32_t)i;
        }
    }

    if (best_var < 0) {
        for (uint32_t i = 0u; i < prob.var_count; ++i) {
            for (uint8_t v = 0u; v < 16u; ++v) {
                if (((prob.domains[i] >> v) & 1u) != 0u) {
                    res->assignment[i] = (int32_t)v;
                    break;
                }
            }
        }
        return true;
    }

    uint16_t dom = prob.domains[(uint32_t)best_var];
    for (uint8_t v = 0u; v < 16u; ++v) {
        if (((dom >> v) & 1u) == 0u) continue;
        PraAiCspProblem branch = prob;
        branch.domains[(uint32_t)best_var] = (uint16_t)(1u << v);
        if (pra_csp_backtrack(branch, res, depth + 1u)) {
            return true;
        }
    }
    return false;
}

PraAiCspResult pra_ai_puzzle_csp_solve(const PraAiCspProblem *prob) {
    PraAiCspResult res;
    memset(&res, 0, sizeof(res));
    for (uint32_t i = 0u; i < PRA_AI_PUZZLE_MAX_VARS; ++i) {
        res.assignment[i] = -1;
    }
    if (prob == NULL || prob->var_count == 0u) {
        return res;
    }
    res.solvable = pra_csp_backtrack(*prob, &res, 0u);
    return res;
}

uint16_t pra_ai_puzzle_grid_transform(uint16_t grid_mask, uint8_t symmetry_op) {
    uint16_t out = 0u;
    uint8_t op = (uint8_t)(symmetry_op & 7u);
    for (uint8_t r = 0u; r < 4u; ++r) {
        for (uint8_t c = 0u; c < 4u; ++c) {
            uint8_t src_bit = (uint8_t)(r * 4u + c);
            if (((grid_mask >> src_bit) & 1u) == 0u) continue;
            uint8_t nr = r;
            uint8_t nc = c;
            switch (op) {
                case 0u: nr = r; nc = c; break;
                case 1u: nr = c; nc = (uint8_t)(3u - r); break;
                case 2u: nr = (uint8_t)(3u - r); nc = (uint8_t)(3u - c); break;
                case 3u: nr = (uint8_t)(3u - c); nc = r; break;
                case 4u: nr = r; nc = (uint8_t)(3u - c); break;
                case 5u: nr = (uint8_t)(3u - r); nc = c; break;
                case 6u: nr = c; nc = r; break;
                default: nr = (uint8_t)(3u - c); nc = (uint8_t)(3u - r); break;
            }
            out = (uint16_t)(out | (uint16_t)(1u << (nr * 4u + nc)));
        }
    }
    return out;
}

uint16_t pra_ai_puzzle_grid_canonical_d4(uint16_t grid_mask) {
    uint16_t best = 0xFFFFu;
    for (uint8_t op = 0u; op < 8u; ++op) {
        uint16_t cand = pra_ai_puzzle_grid_transform(grid_mask, op);
        if (cand < best) {
            best = cand;
        }
    }
    return best;
}

bool pra_ai_puzzle_grid_d4_equivalent(uint16_t mask_a, uint16_t mask_b) {
    return pra_ai_puzzle_grid_canonical_d4(mask_a) == pra_ai_puzzle_grid_canonical_d4(mask_b);
}

PraAiPuzzleRhythmClass pra_ai_puzzle_classify_rhythm(
    const double *intervals_ms,
    size_t count,
    double tolerance_ratio
) {
    if (intervals_ms == NULL || count < 3u) {
        return PRA_AI_RHYTHM_UNKNOWN;
    }
    double tol = (isfinite(tolerance_ratio) && tolerance_ratio > 0.0 && tolerance_ratio < 0.5)
        ? tolerance_ratio
        : 0.15;

    double sum = 0.0;
    for (size_t i = 0u; i < count; ++i) {
        if (!isfinite(intervals_ms[i]) || intervals_ms[i] <= 0.0) {
            return PRA_AI_RHYTHM_UNKNOWN;
        }
        sum += intervals_ms[i];
    }
    double avg = sum / (double)count;

    if (fabs(avg - 400.0) <= 400.0 * tol) {
        return PRA_AI_RHYTHM_STD_A_GALLOP_400MS;
    }
    if (fabs(avg - 300.0) <= 300.0 * tol) {
        return PRA_AI_RHYTHM_STD_AA_GALLOP_300MS;
    }
    if (avg >= 550.0 && avg <= 1250.0) {
        return PRA_AI_RHYTHM_NYHABINGHI_SLOW;
    }
    return PRA_AI_RHYTHM_UNKNOWN;
}

PraAiSwitchEval pra_ai_puzzle_eval_switches(uint64_t current_mask, uint64_t target_mask) {
    PraAiSwitchEval out = {false, 0u, 0.0};
    uint32_t total = pra_popcount64(target_mask);
    if (total == 0u) {
        out.complete = true;
        out.progress_ratio = 1.0;
        return out;
    }
    uint64_t matched = current_mask & target_mask;
    uint32_t done = pra_popcount64(matched);
    out.remaining_switches = total - done;
    out.complete = (out.remaining_switches == 0u);
    out.progress_ratio = (double)done / (double)total;
    return out;
}
