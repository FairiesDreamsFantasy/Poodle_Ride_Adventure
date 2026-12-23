// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Core Decision Tree & Utility Engine AI (C++20 Header)

#ifndef PRA_AI_UTIL_HPP
#define PRA_AI_UTIL_HPP

#include <array>
#include <cstddef>
#include <cstdint>
#include <vector>

namespace pra::ai::utility {

enum class CurveKind : std::uint8_t {
    Linear = 0,
    Polynomial = 1,
    Logistic = 2,
    Exponential = 3,
    Bell = 4
};

struct ResponseCurve {
    CurveKind kind{CurveKind::Linear};
    double slope{1.0};
    double exponent{1.0};
    double shift_x{0.0};
    double shift_y{0.0};
    bool invert{false};

    [[nodiscard]] double evaluate(double norm_x) const noexcept;
};

struct Consideration {
    std::uint32_t blackboard_key{0};
    double min_input{0.0};
    double max_input{1.0};
    double weight{1.0};
    ResponseCurve curve{};
};

struct UtilityAction {
    std::uint32_t action_id{0};
    double base_priority{1.0};
    double hysteresis_bonus{0.0};
    std::vector<Consideration> considerations;
};

struct Blackboard {
    std::array<double, 64> values{};
    std::array<bool, 64> present{};
    std::uint32_t active_action_id{0};
    std::uint64_t tick{0};

    void set(std::uint32_t key, double value) noexcept;
    [[nodiscard]] double get(std::uint32_t key, double fallback = 0.0) const noexcept;
};

struct DecisionResult {
    std::uint32_t chosen_action_id{0};
    double chosen_score{0.0};
    double runner_up_score{0.0};
    double confidence_margin{0.0};
    bool switched{false};
};

class UtilityArbiter {
public:
    [[nodiscard]] static double clamp01(double x) noexcept;
    [[nodiscard]] static double compensate(double raw_product, std::size_t n) noexcept;

    [[nodiscard]] double score_action(const UtilityAction& action, const Blackboard& bb) const noexcept;
    [[nodiscard]] DecisionResult select_action(const std::vector<UtilityAction>& actions, Blackboard& bb) const noexcept;
};

class MarkovPredictor {
public:
    explicit MarkovPredictor(std::size_t state_count = 8);
    void set_row(std::size_t row, const std::vector<double>& probs);
    void step(std::size_t steps = 1);
    [[nodiscard]] std::size_t argmax() const noexcept;
    [[nodiscard]] const std::vector<double>& distribution() const noexcept { return dist_; }

private:
    std::size_t states_;
    std::vector<std::vector<double>> matrix_;
    std::vector<double> dist_;
};

class BayesianBeliefTracker {
public:
    explicit BayesianBeliefTracker(std::size_t hypothesis_count, double laplace_epsilon = 1e-6);
    bool update(const std::vector<double>& likelihoods);
    [[nodiscard]] double entropy_bits() const noexcept;
    [[nodiscard]] const std::vector<double>& posterior() const noexcept { return posterior_; }

private:
    std::vector<double> posterior_;
    double laplace_epsilon_;
};

} // namespace pra::ai::utility

#endif // PRA_AI_UTIL_HPP
