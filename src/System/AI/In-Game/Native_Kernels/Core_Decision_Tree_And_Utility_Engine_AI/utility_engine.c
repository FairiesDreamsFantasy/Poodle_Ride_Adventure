/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Core Decision Tree & Utility Engine AI (C11 Implementation)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Core_Decision_Tree_And_Utility_Engine_AI
 */

#include "utility_engine.h"

#include <math.h>
#include <string.h>

double pra_ai_util_clamp01(double x) {
    if (x < 0.0) {
        return 0.0;
    }
    if (x > 1.0) {
        return 1.0;
    }
    return x;
}

double pra_ai_util_eval_curve(const pra_ai_util_curve_t *curve, double norm_x) {
    if (curve == NULL) {
        return 0.0;
    }
    double x = pra_ai_util_clamp01(norm_x);
    double y = 0.0;

    switch (curve->kind) {
        case PRA_AI_CURVE_LINEAR:
            y = (curve->slope * (x - curve->shift_x)) + curve->shift_y;
            break;
        case PRA_AI_CURVE_POLYNOMIAL: {
            double shifted = x - curve->shift_x;
            double base = (shifted >= 0.0) ? shifted : 0.0;
            double exp_k = (curve->exponent > 0.0) ? curve->exponent : 1.0;
            y = (curve->slope * pow(base, exp_k)) + curve->shift_y;
            break;
        }
        case PRA_AI_CURVE_LOGISTIC: {
            double k = (fabs(curve->slope) > 1e-6) ? curve->slope : 8.0;
            double arg = -k * (x - curve->shift_x);
            if (arg > 40.0) {
                y = 0.0;
            } else if (arg < -40.0) {
                y = 1.0;
            } else {
                y = (1.0 / (1.0 + exp(arg))) + curve->shift_y;
            }
            break;
        }
        case PRA_AI_CURVE_EXPONENTIAL: {
            double rate = (curve->slope > 0.0) ? curve->slope : 2.0;
            double dx = (x > curve->shift_x) ? (x - curve->shift_x) : 0.0;
            y = exp(-rate * dx) + curve->shift_y;
            break;
        }
        case PRA_AI_CURVE_BELL: {
            double sigma = (curve->slope > 1e-4) ? curve->slope : 0.2;
            double d = (x - curve->shift_x) / sigma;
            y = exp(-0.5 * d * d) + curve->shift_y;
            break;
        }
        default:
            y = x;
            break;
    }

    y = pra_ai_util_clamp01(y);
    return (curve->invert != 0U) ? (1.0 - y) : y;
}

double pra_ai_util_compensate(double raw_product, size_t consideration_count) {
    double s = pra_ai_util_clamp01(raw_product);
    if (consideration_count <= 1U) {
        return s;
    }
    double mod_factor = 1.0 - (1.0 / (double)consideration_count);
    double makeup = (1.0 - s) * mod_factor;
    return pra_ai_util_clamp01(s + (makeup * s));
}

void pra_ai_util_bb_init(pra_ai_util_blackboard_t *bb) {
    if (bb == NULL) {
        return;
    }
    memset(bb, 0, sizeof(*bb));
}

void pra_ai_util_bb_set(pra_ai_util_blackboard_t *bb, uint32_t key, double value) {
    if (bb == NULL || key >= 64U) {
        return;
    }
    bb->values[key] = value;
    bb->present[key] = 1U;
}

double pra_ai_util_bb_get(const pra_ai_util_blackboard_t *bb, uint32_t key, double default_val) {
    if (bb == NULL || key >= 64U || bb->present[key] == 0U) {
        return default_val;
    }
    return bb->values[key];
}

double pra_ai_util_score_action(const pra_ai_util_action_t *action,
                                const pra_ai_util_blackboard_t *bb) {
    if (action == NULL || bb == NULL) {
        return 0.0;
    }
    if (action->consideration_count == 0U) {
        return pra_ai_util_clamp01(action->base_priority);
    }

    size_t n = (action->consideration_count <= PRA_AI_UTIL_MAX_CONSIDERATIONS)
                   ? action->consideration_count
                   : PRA_AI_UTIL_MAX_CONSIDERATIONS;
    double prod = 1.0;

    for (size_t i = 0U; i < n; ++i) {
        const pra_ai_util_consideration_t *c = &action->considerations[i];
        double raw = pra_ai_util_bb_get(bb, c->blackboard_key, c->min_input);
        double span = c->max_input - c->min_input;
        double norm = (fabs(span) > 1e-9) ? ((raw - c->min_input) / span) : 0.0;
        double score = pra_ai_util_eval_curve(&c->curve, norm);
        double w = (c->weight > 0.0) ? c->weight : 1.0;
        double weighted = pow(pra_ai_util_clamp01(score), w);
        prod *= weighted;
        if (prod <= 1e-9) {
            return 0.0;
        }
    }

    double compensated = pra_ai_util_compensate(prod, n);
    double priority_scale = (action->base_priority > 0.0) ? action->base_priority : 1.0;
    double total = compensated * priority_scale;

    if (bb->active_action_id == action->action_id && action->hysteresis_bonus > 0.0) {
        total += action->hysteresis_bonus;
    }
    return total;
}

int pra_ai_util_select_action(const pra_ai_util_action_t *actions,
                              size_t action_count,
                              pra_ai_util_blackboard_t *bb,
                              pra_ai_util_decision_t *out_decision) {
    if (actions == NULL || action_count == 0U || bb == NULL || out_decision == NULL) {
        return -1;
    }
    memset(out_decision, 0, sizeof(*out_decision));

    double best_score = -1.0;
    double second_score = -1.0;
    uint32_t best_id = 0U;

    for (size_t i = 0U; i < action_count; ++i) {
        double sc = pra_ai_util_score_action(&actions[i], bb);
        if (sc > best_score) {
            second_score = best_score;
            best_score = sc;
            best_id = actions[i].action_id;
        } else if (sc > second_score) {
            second_score = sc;
        }
    }

    out_decision->chosen_action_id = best_id;
    out_decision->chosen_score = (best_score > 0.0) ? best_score : 0.0;
    out_decision->runner_up_score = (second_score > 0.0) ? second_score : 0.0;
    out_decision->confidence_margin = out_decision->chosen_score - out_decision->runner_up_score;
    out_decision->switched = (bb->active_action_id != best_id) ? 1U : 0U;

    bb->active_action_id = best_id;
    bb->tick += 1ULL;
    return 0;
}

void pra_ai_util_markov_init(pra_ai_util_markov_t *mk, size_t state_count) {
    if (mk == NULL) {
        return;
    }
    memset(mk, 0, sizeof(*mk));
    size_t n = (state_count > 0U && state_count <= PRA_AI_UTIL_MARKOV_STATES)
                   ? state_count
                   : PRA_AI_UTIL_MARKOV_STATES;
    mk->state_count = n;
    double uniform = 1.0 / (double)n;
    for (size_t i = 0U; i < n; ++i) {
        mk->distribution[i] = uniform;
        for (size_t j = 0U; j < n; ++j) {
            mk->transition[i][j] = (i == j) ? 1.0 : 0.0;
        }
    }
}

void pra_ai_util_markov_set_row(pra_ai_util_markov_t *mk, size_t row, const double *probs) {
    if (mk == NULL || probs == NULL || row >= mk->state_count) {
        return;
    }
    double sum = 0.0;
    for (size_t j = 0U; j < mk->state_count; ++j) {
        double p = (probs[j] > 0.0) ? probs[j] : 0.0;
        mk->transition[row][j] = p;
        sum += p;
    }
    if (sum > 1e-12) {
        for (size_t j = 0U; j < mk->state_count; ++j) {
            mk->transition[row][j] /= sum;
        }
    } else {
        mk->transition[row][row] = 1.0;
    }
}

void pra_ai_util_markov_step(pra_ai_util_markov_t *mk, size_t steps) {
    if (mk == NULL || mk->state_count == 0U) {
        return;
    }
    double next_dist[PRA_AI_UTIL_MARKOV_STATES];
    for (size_t s = 0U; s < steps; ++s) {
        for (size_t j = 0U; j < mk->state_count; ++j) {
            double acc = 0.0;
            for (size_t i = 0U; i < mk->state_count; ++i) {
                acc += mk->distribution[i] * mk->transition[i][j];
            }
            next_dist[j] = acc;
        }
        double norm = 0.0;
        for (size_t j = 0U; j < mk->state_count; ++j) {
            norm += next_dist[j];
        }
        if (norm > 1e-12) {
            for (size_t j = 0U; j < mk->state_count; ++j) {
                mk->distribution[j] = next_dist[j] / norm;
            }
        }
    }
}

size_t pra_ai_util_markov_argmax(const pra_ai_util_markov_t *mk) {
    if (mk == NULL || mk->state_count == 0U) {
        return 0U;
    }
    size_t best = 0U;
    for (size_t i = 1U; i < mk->state_count; ++i) {
        if (mk->distribution[i] > mk->distribution[best]) {
            best = i;
        }
    }
    return best;
}

void pra_ai_util_bayes_init(pra_ai_util_bayes_t *b, size_t hypothesis_count, double laplace_epsilon) {
    if (b == NULL) {
        return;
    }
    memset(b, 0, sizeof(*b));
    size_t n = (hypothesis_count > 0U && hypothesis_count <= PRA_AI_UTIL_MAX_HYPOTHESES)
                   ? hypothesis_count
                   : 4U;
    b->hypothesis_count = n;
    b->laplace_epsilon = (laplace_epsilon > 0.0) ? laplace_epsilon : 1e-6;
    double uniform = 1.0 / (double)n;
    for (size_t i = 0U; i < n; ++i) {
        b->posterior[i] = uniform;
    }
}

int pra_ai_util_bayes_update(pra_ai_util_bayes_t *b, const double *likelihoods) {
    if (b == NULL || likelihoods == NULL || b->hypothesis_count == 0U) {
        return -1;
    }
    double denom = 0.0;
    double unnorm[PRA_AI_UTIL_MAX_HYPOTHESES];
    for (size_t i = 0U; i < b->hypothesis_count; ++i) {
        double lik = (likelihoods[i] > 0.0) ? likelihoods[i] : 0.0;
        unnorm[i] = b->posterior[i] * (lik + b->laplace_epsilon);
        denom += unnorm[i];
    }
    if (denom <= 1e-18) {
        return -2;
    }
    for (size_t i = 0U; i < b->hypothesis_count; ++i) {
        b->posterior[i] = unnorm[i] / denom;
    }
    return 0;
}

double pra_ai_util_bayes_entropy(const pra_ai_util_bayes_t *b) {
    if (b == NULL) {
        return 0.0;
    }
    double h = 0.0;
    for (size_t i = 0U; i < b->hypothesis_count; ++i) {
        double p = b->posterior[i];
        if (p > 1e-15) {
            h -= p * log2(p);
        }
    }
    return h;
}
