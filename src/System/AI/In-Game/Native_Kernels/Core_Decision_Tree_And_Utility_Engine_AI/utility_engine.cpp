// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Core Decision Tree & Utility Engine AI (C++20 Implementation)

#include "utility_engine.hpp"

#include <algorithm>
#include <cmath>

namespace pra::ai::utility {

double UtilityArbiter::clamp01(double x) noexcept {
    return std::clamp(x, 0.0, 1.0);
}

double ResponseCurve::evaluate(double norm_x) const noexcept {
    const double x = UtilityArbiter::clamp01(norm_x);
    double y = 0.0;

    switch (kind) {
        case CurveKind::Linear:
            y = (slope * (x - shift_x)) + shift_y;
            break;
        case CurveKind::Polynomial: {
            const double base = std::max(0.0, x - shift_x);
            const double exp_k = exponent > 0.0 ? exponent : 1.0;
            y = (slope * std::pow(base, exp_k)) + shift_y;
            break;
        }
        case CurveKind::Logistic: {
            const double k = std::fabs(slope) > 1e-6 ? slope : 8.0;
            const double arg = -k * (x - shift_x);
            if (arg > 40.0) {
                y = 0.0;
            } else if (arg < -40.0) {
                y = 1.0;
            } else {
                y = (1.0 / (1.0 + std::exp(arg))) + shift_y;
            }
            break;
        }
        case CurveKind::Exponential: {
            const double rate = slope > 0.0 ? slope : 2.0;
            const double dx = std::max(0.0, x - shift_x);
            y = std::exp(-rate * dx) + shift_y;
            break;
        }
        case CurveKind::Bell: {
            const double sigma = slope > 1e-4 ? slope : 0.2;
            const double d = (x - shift_x) / sigma;
            y = std::exp(-0.5 * d * d) + shift_y;
            break;
        }
    }

    y = UtilityArbiter::clamp01(y);
    return invert ? (1.0 - y) : y;
}

double UtilityArbiter::compensate(double raw_product, std::size_t n) noexcept {
    const double s = clamp01(raw_product);
    if (n <= 1U) {
        return s;
    }
    const double mod_factor = 1.0 - (1.0 / static_cast<double>(n));
    const double makeup = (1.0 - s) * mod_factor;
    return clamp01(s + (makeup * s));
}

void Blackboard::set(std::uint32_t key, double value) noexcept {
    if (key < values.size()) {
        values[key] = value;
        present[key] = true;
    }
}

double Blackboard::get(std::uint32_t key, double fallback) const noexcept {
    if (key < values.size() && present[key]) {
        return values[key];
    }
    return fallback;
}

double UtilityArbiter::score_action(const UtilityAction& action, const Blackboard& bb) const noexcept {
    if (action.considerations.empty()) {
        return clamp01(action.base_priority);
    }
    double prod = 1.0;
    for (const auto& c : action.considerations) {
        const double raw = bb.get(c.blackboard_key, c.min_input);
        const double span = c.max_input - c.min_input;
        const double norm = std::fabs(span) > 1e-9 ? ((raw - c.min_input) / span) : 0.0;
        const double sc = c.curve.evaluate(norm);
        const double w = c.weight > 0.0 ? c.weight : 1.0;
        prod *= std::pow(clamp01(sc), w);
        if (prod <= 1e-9) {
            return 0.0;
        }
    }

    double total = compensate(prod, action.considerations.size())
                 * (action.base_priority > 0.0 ? action.base_priority : 1.0);
    if (bb.active_action_id == action.action_id && action.hysteresis_bonus > 0.0) {
        total += action.hysteresis_bonus;
    }
    return total;
}

DecisionResult UtilityArbiter::select_action(const std::vector<UtilityAction>& actions, Blackboard& bb) const noexcept {
    DecisionResult res{};
    if (actions.empty()) {
        return res;
    }

    double best_score = -1.0;
    double second_score = -1.0;
    std::uint32_t best_id = 0U;

    for (const auto& act : actions) {
        const double sc = score_action(act, bb);
        if (sc > best_score) {
            second_score = best_score;
            best_score = sc;
            best_id = act.action_id;
        } else if (sc > second_score) {
            second_score = sc;
        }
    }

    res.chosen_action_id = best_id;
    res.chosen_score = std::max(0.0, best_score);
    res.runner_up_score = std::max(0.0, second_score);
    res.confidence_margin = res.chosen_score - res.runner_up_score;
    res.switched = (bb.active_action_id != best_id);

    bb.active_action_id = best_id;
    bb.tick += 1ULL;
    return res;
}

MarkovPredictor::MarkovPredictor(std::size_t state_count)
    : states_(state_count > 0 ? state_count : 1U),
      matrix_(states_, std::vector<double>(states_, 0.0)),
      dist_(states_, 1.0 / static_cast<double>(states_)) {
    for (std::size_t i = 0; i < states_; ++i) {
        matrix_[i][i] = 1.0;
    }
}

void MarkovPredictor::set_row(std::size_t row, const std::vector<double>& probs) {
    if (row >= states_ || probs.size() < states_) {
        return;
    }
    double sum = 0.0;
    for (std::size_t j = 0; j < states_; ++j) {
        matrix_[row][j] = std::max(0.0, probs[j]);
        sum += matrix_[row][j];
    }
    if (sum > 1e-12) {
        for (std::size_t j = 0; j < states_; ++j) {
            matrix_[row][j] /= sum;
        }
    } else {
        matrix_[row][row] = 1.0;
    }
}

void MarkovPredictor::step(std::size_t steps) {
    std::vector<double> next(states_, 0.0);
    for (std::size_t s = 0; s < steps; ++s) {
        for (std::size_t j = 0; j < states_; ++j) {
            double acc = 0.0;
            for (std::size_t i = 0; i < states_; ++i) {
                acc += dist_[i] * matrix_[i][j];
            }
            next[j] = acc;
        }
        double norm = 0.0;
        for (double v : next) {
            norm += v;
        }
        if (norm > 1e-12) {
            for (std::size_t j = 0; j < states_; ++j) {
                dist_[j] = next[j] / norm;
            }
        }
    }
}

std::size_t MarkovPredictor::argmax() const noexcept {
    std::size_t best = 0;
    for (std::size_t i = 1; i < dist_.size(); ++i) {
        if (dist_[i] > dist_[best]) {
            best = i;
        }
    }
    return best;
}

BayesianBeliefTracker::BayesianBeliefTracker(std::size_t hypothesis_count, double laplace_epsilon)
    : posterior_(hypothesis_count > 0 ? hypothesis_count : 1U,
                 1.0 / static_cast<double>(hypothesis_count > 0 ? hypothesis_count : 1U)),
      laplace_epsilon_(laplace_epsilon > 0.0 ? laplace_epsilon : 1e-6) {}

bool BayesianBeliefTracker::update(const std::vector<double>& likelihoods) {
    if (likelihoods.size() < posterior_.size()) {
        return false;
    }
    double denom = 0.0;
    std::vector<double> unnorm(posterior_.size(), 0.0);
    for (std::size_t i = 0; i < posterior_.size(); ++i) {
        const double lik = std::max(0.0, likelihoods[i]);
        unnorm[i] = posterior_[i] * (lik + laplace_epsilon_);
        denom += unnorm[i];
    }
    if (denom <= 1e-18) {
        return false;
    }
    for (std::size_t i = 0; i < posterior_.size(); ++i) {
        posterior_[i] = unnorm[i] / denom;
    }
    return true;
}

double BayesianBeliefTracker::entropy_bits() const noexcept {
    double h = 0.0;
    for (double p : posterior_) {
        if (p > 1e-15) {
            h -= p * std::log2(p);
        }
    }
    return h;
}

} // namespace pra::ai::utility
