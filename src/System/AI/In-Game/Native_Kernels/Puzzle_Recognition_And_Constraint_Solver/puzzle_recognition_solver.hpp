// SPDX-License-Identifier: GPL-3.0-or-later
#ifndef PRA_AI_PUZZLE_RECOGNITION_SOLVER_HPP
#define PRA_AI_PUZZLE_RECOGNITION_SOLVER_HPP

#include <array>
#include <cstddef>
#include <cstdint>
#include <span>
#include <vector>

namespace pra::ai::puzzle_solver {

inline constexpr std::size_t kMaxVars = 16;

enum class RhythmClass : std::uint8_t {
    Unknown = 0,
    StdAGallop400Ms = 1,
    StdAAGallop300Ms = 2,
    NyhabinghiSlow = 3
};

enum class CspRelation : std::uint8_t {
    NotEqual = 0,
    LessThan = 1,
    Adjacent = 2
};

struct CspEdge {
    std::uint8_t var_a{0};
    std::uint8_t var_b{0};
    CspRelation relation{CspRelation::NotEqual};
};

struct CspResult {
    bool solvable{false};
    std::uint32_t iterations{0};
    std::uint32_t pruned_values{0};
    std::array<int, kMaxVars> assignment{};
};

struct SwitchEvaluation {
    bool complete{false};
    std::uint32_t remaining_switches{0};
    double progress_ratio{0.0};
};

class ConstraintSolver {
public:
    explicit ConstraintSolver(std::size_t var_count, std::uint16_t initial_domain) noexcept;
    bool add_edge(std::uint8_t var_a, std::uint8_t var_b, CspRelation rel);
    [[nodiscard]] CspResult solve() const;

private:
    std::size_t var_count_{0};
    std::array<std::uint16_t, kMaxVars> domains_{};
    std::vector<CspEdge> edges_{};

    bool run_ac3(
        std::array<std::uint16_t, kMaxVars>& doms,
        std::uint32_t& iterations,
        std::uint32_t& pruned
    ) const noexcept;

    bool backtrack(
        std::array<std::uint16_t, kMaxVars> doms,
        CspResult& res,
        std::size_t depth
    ) const noexcept;
};

[[nodiscard]] std::uint16_t grid_transform_d4(std::uint16_t mask, std::uint8_t op) noexcept;
[[nodiscard]] std::uint16_t grid_canonical_d4(std::uint16_t mask) noexcept;
[[nodiscard]] bool grid_d4_equivalent(std::uint16_t a, std::uint16_t b) noexcept;
[[nodiscard]] RhythmClass classify_rhythm(std::span<const double> intervals_ms, double tol_ratio = 0.15) noexcept;
[[nodiscard]] SwitchEvaluation evaluate_switches(std::uint64_t current_mask, std::uint64_t target_mask) noexcept;

} // namespace pra::ai::puzzle_solver

#endif // PRA_AI_PUZZLE_RECOGNITION_SOLVER_HPP
