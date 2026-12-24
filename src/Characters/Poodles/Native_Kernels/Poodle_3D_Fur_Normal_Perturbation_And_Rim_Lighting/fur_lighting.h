/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_FUR_LIGHTING_H
#define PRA_PDL_FUR_LIGHTING_H

#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef struct PraPdlVec3 {
    double x;
    double y;
    double z;
} PraPdlVec3;

typedef struct PraPdlFurShaderSpec {
    double curl_freq;
    double bump_strength;
    double primary_roughness;
    double secondary_roughness;
    double primary_shift;
    double secondary_shift;
    double rim_power;
    double rim_gain;
    double diffuse_wrap;
} PraPdlFurShaderSpec;

typedef struct PraPdlFurSample {
    double diffuse;
    double primary_spec;
    double secondary_spec;
    double rim_term;
    double total_intensity;
    PraPdlVec3 perturbed_normal;
} PraPdlFurSample;

PraPdlFurShaderSpec pra_pdl_fur_spec_for_poodle(uint32_t crafted_index);
double pra_pdl_fur_fbm3(double x, double y, double z, uint32_t octaves);
PraPdlVec3 pra_pdl_fur_perturb_normal(
    PraPdlVec3 base_n,
    PraPdlVec3 pos,
    double freq,
    double strength
);
double pra_pdl_fur_kajiya_kay_lobe(
    PraPdlVec3 shifted_tangent,
    PraPdlVec3 half_vec,
    double roughness
);
PraPdlFurSample pra_pdl_fur_evaluate(
    const PraPdlFurShaderSpec *spec,
    PraPdlVec3 pos,
    PraPdlVec3 normal,
    PraPdlVec3 tangent,
    PraPdlVec3 view_dir,
    PraPdlVec3 light_dir
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_FUR_LIGHTING_H */
