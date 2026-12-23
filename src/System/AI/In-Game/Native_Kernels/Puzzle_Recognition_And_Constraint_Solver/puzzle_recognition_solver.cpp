// SPDX-License-Identifier: GPL-3.0-or-later
#include "puzzle_recognition_solver.hpp"

#include <algorithm>
#include <bit>
#include <cmath>

namespace pra::ai::puzzle_solver {

namespace {

[[nodiscard]] constexpr bool rel_ok(std::uint8_t a, std::uint8_t b, CspRelation r) noexcept {
    switch (r) {
        case CspRelation::NotEqual: return a != b;
        case CspRelation::LessThan: return a < b;
        case CspRelation::Adjacent: return (a > b ? a - b : b - a) == 1u;
    }
    return a != b;
}

bool revise(
    std::uint16_t& dom_a,
    std::uint16_t dom_b,
    CspRelation rel,
    bool reversed,
    std::uint32_t& pruned
) noexcept {
    const std::uint16_t orig = dom_a;
    std::uint16_t kept = 0u;
    for (std::uint8_t va = 0u; va < 16u; ++va) {
        if (((orig >> va) & 1u) == 0u) continue;
        bool ok = false;
        for (std::uint8_t vb = 0u; vb < 16u; ++vb) {
            if (((dom_b >> vb) & 1u) == 0u) continue;
            if (reversed ? rel_ok(vb, va, rel) : rel_ok(va, vb, rel)) {
                ok = true;
                break;
            }
        }
        if (ok) {
            kept = static_cast<std::uint16_t>(kept | static_cast<std::uint16_t>(1u << va));
        } else {
            ++pruned;
        }
    }
    dom_a = kept;
    return kept != orig;
}

} // namespace

ConstraintSolver::ConstraintSolver(std::size_t var_count, std::uint16_t initial_domain) noexcept
    : var_count_(std::min(var_count, kMaxVars)) {
    domains_.fill(0u);
    for (std::size_t i = 0; i < var_count_; ++i) {
        domains_[i] = initial_domain;
    }
}

bool ConstraintSolver::add_edge(std::uint8_t var_a, std::uint8_t var_b, CspRelation rel) {
    if (var_a >= var_count_ || var_b >= var_count_ || var_a == var_b) {
        return false;
    }
    edges_.push_back(CspEdge{var_a, var_b, rel});
    return true;
}

bool ConstraintSolver::run_ac3(
    std::array<std::uint16_t, kMaxVars>& doms,
    std::uint32_t& iterations,
    std::uint32_t& pruned
) const noexcept {
    bool changed = true;
    while (changed && iterations < 256u) {
        changed = false;
        ++iterations;
        for (const CspEdge& e : edges_) {
            if (revise(doms[e.var_a], doms[e.var_b], e.relation, false, pruned)) {
                changed = true;
                if (doms[e.var_a] == 0u) return false;
            }
            if (revise(doms[e.var_b], doms[e.var_a], e.relation, true, pruned)) {
                changed = true;
                if (doms[e.var_b] == 0u) return false;
            }
        }
    }
    return true;
}

bool ConstraintSolver::backtrack(
    std::array<std::uint16_t, kMaxVars> doms,
    CspResult& res,
    std::size_t depth
) const noexcept {
    if (depth > kMaxVars) return false;
    std::uint32_t iters = 0u;
    std::uint32_t pruned = 0u;
    const bool ok = run_ac3(doms, iters, pruned);
    res.iterations += iters;
    res.pruned_values += pruned;
    if (!ok) return false;

    int best_var = -1;
    int best_size = 99;
    for (std::size_t i = 0; i < var_count_; ++i) {
        const int sz = std::popcount(doms[i]);
        if (sz == 0) return false;
        if (sz > 1 && sz < best_size) {
            best_size = sz;
            best_var = static_cast<int>(i);
        }
    }

    if (best_var < 0) {
        for (std::size_t i = 0; i < var_count_; ++i) {
            res.assignment[i] = std::countr_zero(doms[i]);
        }
        return true;
    }

    const std::uint16_t d = doms[static_cast<std::size_t>(best_var)];
    for (std::uint8_t v = 0u; v < 16u; ++v) {
        if (((d >> v) & 1u) == 0u) continue;
        auto branch = doms;
        branch[static_cast<std::size_t>(best_var)] = static_cast<std::uint16_t>(1u << v);
        if (backtrack(branch, res, depth + 1)) {
            return true;
        }
    }
    return false;
}

CspResult ConstraintSolver::solve() const {
    CspResult res{};
    res.assignment.fill(-1);
    if (var_count_ == 0) return res;
    res.solvable = backtrack(domains_, res, 0);
    return res;
}

std::uint16_t grid_transform_d4(std::uint16_t mask, std::uint8_t op) noexcept {
    std::uint16_t out = 0u;
    const std::uint8_t mode = static_cast<std::uint8_t>(op & 7u);
    for (std::uint8_t r = 0u; r < 4u; ++r) {
        for (std::uint8_t c = 0u; c < 4u; ++c) {
            if (((mask >> (r * 4u + c)) & 1u) == 0u) continue;
            std::uint8_t nr = r;
            std::uint8_t nc = c;
            switch (mode) {
                case 0u: break;
                case 1u: nr = c; nc = static_cast<std::uint8_t>(3u - r); break;
                case 2u: nr = static_cast<std::uint8_t>(3u - r); nc = static_cast<std::uint8_t>(3u - c); break;
                case 3u: nr = static_cast<std::uint8_t>(3u - c); nc = r; break;
                case 4u: nc = static_cast<std::uint8_t>(3u - c); break;
                case 5u: nr = static_cast<std::uint8_t>(3u - r); break;
                case 6u: nr = c; nc = r; break;
                default: nr = static_cast<std::uint8_t>(3u - c); nc = static_cast<std::uint8_t>(3u - r); break;
            }
            out = static_cast<std::uint16_t>(out | static_cast<std::uint16_t>(1u << (nr * 4u + nc)));
        }
    }
    return out;
}

std::uint16_t grid_canonical_d4(std::uint16_t mask) noexcept {
    std::uint16_t best = 0xFFFFu;
    for (std::uint8_t op = 0u; op < 8u; ++op) {
        best = std::min(best, grid_transform_d4(mask, op));
    }
    return best;
}

bool grid_d4_equivalent(std::uint16_t a, std::uint16_t b) noexcept {
    return grid_canonical_d4(a) == grid_canonical_d4(b);
}

RhythmClass classify_rhythm(std::span<const double> intervals_ms, double tol_ratio) noexcept {
    if (intervals_ms.size() < 3) return RhythmClass::Unknown;
    const double tol = (std::isfinite(tol_ratio) && tol_ratio > 0.0 && tol_ratio < 0.5) ? tol_ratio : 0.15;
    double sum = 0.0;
    for (double ms : intervals_ms) {
        if (!std::isfinite(ms) || ms <= 0.0) return RhythmClass::Unknown;
        sum += ms;
    }
    const double avg = sum / static_cast<double>(intervals_ms.size());
    if (std::fabs(avg - 400.0) <= 400.0 * tol) return RhythmClass::StdAGallop400Ms;
    if (std::fabs(avg - 300.0) <= 300.0 * tol) return RhythmClass::StdAAGallop300Ms;
    if (avg >= 550.0 && avg <= 1250.0) return RhythmClass::NyhabinghiSlow;
    return RhythmClass::Unknown;
}

SwitchEvaluation evaluate_switches(std::uint64_t current_mask, std::uint64_t target_mask) noexcept {
    const auto total = static_cast<std::uint32_t>(std::popcount(target_mask));
    if (total == 0u) return SwitchEvaluation{true, 0u, 1.0};
    const auto done = static_cast<std::uint32_t>(std::popcount(current_mask & target_mask));
    const std::uint32_t rem = total - done;
    return SwitchEvaluation{rem == 0u, rem, static_cast<double>(done) / static_cast<double>(total)};
}

} // namespace pra::ai::puzzle_solver
