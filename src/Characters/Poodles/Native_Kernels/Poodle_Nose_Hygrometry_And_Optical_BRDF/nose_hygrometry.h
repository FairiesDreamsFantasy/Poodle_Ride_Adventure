/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_NOSE_HYGROMETRY_H
#define PRA_PDL_NOSE_HYGROMETRY_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_NOSE_WARM_TEMP_C       36.8
#define PRA_PDL_NOSE_COLD_TEMP_C       26.4
#define PRA_PDL_NOSE_WATER_IOR         1.333
#define PRA_PDL_NOSE_DRY_ROUGHNESS     0.140
#define PRA_PDL_NOSE_WET_ROUGHNESS     0.032

typedef enum PraPdlNoseStd {
    PRA_PDL_NOSE_REJECTED = 0,
    PRA_PDL_NOSE_STD_A_WARM_DRY = 1, /* Abigay, Anninne-Amelia, Dymond, Abigail */
    PRA_PDL_NOSE_STD_C_COLD_WET = 2  /* Non-crafted / Olga-Olivia */
} PraPdlNoseStd;

typedef enum PraPdlNoseBreedId {
    PRA_PDL_NOSE_CHAR_UNKNOWN = 0,
    PRA_PDL_NOSE_CHAR_ABIGAY = 1,
    PRA_PDL_NOSE_CHAR_ANNINNE = 2,
    PRA_PDL_NOSE_CHAR_DYMOND = 3,
    PRA_PDL_NOSE_CHAR_ABIGAIL = 4,
    PRA_PDL_NOSE_CHAR_OLGA_OLIVIA = 5
} PraPdlNoseBreedId;

typedef struct PraPdlNoseBrdfResult {
    PraPdlNoseStd standard;
    double surface_temp_c;
    double moisture_film_um;
    double effective_roughness;
    double smith_ggx_specular;
    double mirror_catchlight_gain;
    double diffuse_keratin_r;
    double diffuse_keratin_g;
    double diffuse_keratin_b;
    double thin_film_ior_rgb[3];
    bool warm_and_dry;
} PraPdlNoseBrdfResult;

PraPdlNoseStd pra_pdl_nose_classify_character(PraPdlNoseBreedId id);
double pra_pdl_nose_cauchy_water_ior(double wavelength_nm);
double pra_pdl_nose_smith_geometry(double ndv, double ndl, double roughness);
PraPdlNoseBrdfResult pra_pdl_nose_evaluate_brdf(
    PraPdlNoseBreedId id,
    double ndl,
    double ndv,
    double ndh,
    double ambient_humidity_norm
);
bool pra_pdl_nose_verify_segregation(PraPdlNoseBreedId id, const PraPdlNoseBrdfResult *res);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_NOSE_HYGROMETRY_H */
