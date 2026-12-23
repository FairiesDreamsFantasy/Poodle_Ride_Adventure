/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_FIRMWARE_H
#define PRA_SEC_FIRMWARE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_FW_MODES (5.0)
#define PRA_SEC_FW_BIOS (1.0)
#define PRA_SEC_FW_OK (1.0)

typedef struct PraSecFwMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecFwMetrics;

PraSecFwMetrics pra_sec_fw_evaluate(double alpha, double beta, double gamma);
double pra_sec_fw_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_fw_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_FIRMWARE_H */
