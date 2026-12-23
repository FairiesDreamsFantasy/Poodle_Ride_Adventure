/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_AI_PUZZLE_RECOGNITION_SOLVER_H
#define PRA_AI_PUZZLE_RECOGNITION_SOLVER_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_PUZZLE_MAX_VARS      16u
#define PRA_AI_PUZZLE_MAX_EDGES     64u
#define PRA_AI_PUZZLE_GRID_DIM      4u
#define PRA_AI_PUZZLE_GRID_CELLS    16u

typedef enum PraAiPuzzleRhythmClass {
    PRA_AI_RHYTHM_UNKNOWN = 0,
    PRA_AI_RHYTHM_STD_A_GALLOP_400MS = 1,
    PRA_AI_RHYTHM_STD_AA_GALLOP_300MS = 2,
    PRA_AI_RHYTHM_NYHABINGHI_SLOW = 3
} PraAiPuzzleRhythmClass;

typedef struct PraAiCspEdge {
    uint8_t var_a;
    uint8_t var_b;
    uint8_t relation; /* 0 = != (all-diff), 1 = var_a < var_b, 2 = |a-b| == 1 */
} PraAiCspEdge;

typedef struct PraAiCspProblem {
    uint32_t var_count;
    uint32_t edge_count;
    uint16_t domains[PRA_AI_PUZZLE_MAX_VARS];
    PraAiCspEdge edges[PRA_AI_PUZZLE_MAX_EDGES];
} PraAiCspProblem;

typedef struct PraAiCspResult {
    bool solvable;
    uint32_t iterations;
    uint32_t pruned_values;
    int32_t assignment[PRA_AI_PUZZLE_MAX_VARS];
} PraAiCspResult;

typedef struct PraAiSwitchEval {
    bool complete;
    uint32_t remaining_switches;
    double progress_ratio;
} PraAiSwitchEval;

void pra_ai_puzzle_csp_init(PraAiCspProblem *prob, uint32_t var_count, uint16_t initial_domain_mask);
bool pra_ai_puzzle_csp_add_edge(PraAiCspProblem *prob, uint8_t var_a, uint8_t var_b, uint8_t relation);
bool pra_ai_puzzle_csp_ac3(PraAiCspProblem *prob, uint32_t *out_iterations, uint32_t *out_pruned);
PraAiCspResult pra_ai_puzzle_csp_solve(const PraAiCspProblem *prob);

uint16_t pra_ai_puzzle_grid_transform(uint16_t grid_mask, uint8_t symmetry_op);
uint16_t pra_ai_puzzle_grid_canonical_d4(uint16_t grid_mask);
bool pra_ai_puzzle_grid_d4_equivalent(uint16_t mask_a, uint16_t mask_b);

PraAiPuzzleRhythmClass pra_ai_puzzle_classify_rhythm(
    const double *intervals_ms,
    size_t count,
    double tolerance_ratio
);

PraAiSwitchEval pra_ai_puzzle_eval_switches(uint64_t current_mask, uint64_t target_mask);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_PUZZLE_RECOGNITION_SOLVER_H */
