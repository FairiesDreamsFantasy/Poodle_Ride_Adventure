/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Core Decision Tree & Utility Engine AI (C11 Header)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Core_Decision_Tree_And_Utility_Engine_AI
 */

#ifndef PRA_AI_UTIL_H
#define PRA_AI_UTIL_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_UTIL_MAX_CONSIDERATIONS 8U
#define PRA_AI_UTIL_MAX_ACTIONS        32U
#define PRA_AI_UTIL_MARKOV_STATES      8U
#define PRA_AI_UTIL_MAX_HYPOTHESES     16U

typedef enum pra_ai_util_curve_kind {
    PRA_AI_CURVE_LINEAR       = 0,
    PRA_AI_CURVE_POLYNOMIAL   = 1,
    PRA_AI_CURVE_LOGISTIC     = 2,
    PRA_AI_CURVE_EXPONENTIAL  = 3,
    PRA_AI_CURVE_BELL         = 4
} pra_ai_util_curve_kind_t;

typedef struct pra_ai_util_curve {
    pra_ai_util_curve_kind_t kind;
    double slope;
    double exponent;
    double shift_x;
    double shift_y;
    uint8_t invert;
} pra_ai_util_curve_t;

typedef struct pra_ai_util_consideration {
    uint32_t            blackboard_key;
    double              min_input;
    double              max_input;
    double              weight;
    pra_ai_util_curve_t curve;
} pra_ai_util_consideration_t;

typedef struct pra_ai_util_action {
    uint32_t                    action_id;
    double                      base_priority;
    double                      hysteresis_bonus;
    pra_ai_util_consideration_t considerations[PRA_AI_UTIL_MAX_CONSIDERATIONS];
    size_t                      consideration_count;
} pra_ai_util_action_t;

typedef struct pra_ai_util_blackboard {
    double  values[64];
    uint8_t present[64];
    uint32_t active_action_id;
    uint64_t tick;
} pra_ai_util_blackboard_t;

typedef struct pra_ai_util_decision {
    uint32_t chosen_action_id;
    double   chosen_score;
    double   runner_up_score;
    double   confidence_margin;
    uint8_t  switched;
} pra_ai_util_decision_t;

typedef struct pra_ai_util_markov {
    double transition[PRA_AI_UTIL_MARKOV_STATES][PRA_AI_UTIL_MARKOV_STATES];
    double distribution[PRA_AI_UTIL_MARKOV_STATES];
    size_t state_count;
} pra_ai_util_markov_t;

typedef struct pra_ai_util_bayes {
    double posterior[PRA_AI_UTIL_MAX_HYPOTHESES];
    size_t hypothesis_count;
    double laplace_epsilon;
} pra_ai_util_bayes_t;

double pra_ai_util_clamp01(double x);
double pra_ai_util_eval_curve(const pra_ai_util_curve_t *curve, double norm_x);
double pra_ai_util_compensate(double raw_product, size_t consideration_count);

void   pra_ai_util_bb_init(pra_ai_util_blackboard_t *bb);
void   pra_ai_util_bb_set(pra_ai_util_blackboard_t *bb, uint32_t key, double value);
double pra_ai_util_bb_get(const pra_ai_util_blackboard_t *bb, uint32_t key, double default_val);

double pra_ai_util_score_action(const pra_ai_util_action_t *action,
                                const pra_ai_util_blackboard_t *bb);

int    pra_ai_util_select_action(const pra_ai_util_action_t *actions,
                                 size_t action_count,
                                 pra_ai_util_blackboard_t *bb,
                                 pra_ai_util_decision_t *out_decision);

void   pra_ai_util_markov_init(pra_ai_util_markov_t *mk, size_t state_count);
void   pra_ai_util_markov_set_row(pra_ai_util_markov_t *mk, size_t row, const double *probs);
void   pra_ai_util_markov_step(pra_ai_util_markov_t *mk, size_t steps);
size_t pra_ai_util_markov_argmax(const pra_ai_util_markov_t *mk);

void   pra_ai_util_bayes_init(pra_ai_util_bayes_t *b, size_t hypothesis_count, double laplace_epsilon);
int    pra_ai_util_bayes_update(pra_ai_util_bayes_t *b, const double *likelihoods);
double pra_ai_util_bayes_entropy(const pra_ai_util_bayes_t *b);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_UTIL_H */
