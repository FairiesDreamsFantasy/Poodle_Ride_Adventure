/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "nose_hygrometry.h"

#include <math.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static double clamp_u(double v, double lo, double hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
}

PraPdlNoseStd pra_pdl_nose_classify_character(PraPdlNoseBreedId id) {
    switch (id) {
        case PRA_PDL_NOSE_CHAR_ABIGAY:
        case PRA_PDL_NOSE_CHAR_ANNINNE:
        case PRA_PDL_NOSE_CHAR_DYMOND:
        case PRA_PDL_NOSE_CHAR_ABIGAIL:
            return PRA_PDL_NOSE_STD_A_WARM_DRY;
        case PRA_PDL_NOSE_CHAR_OLGA_OLIVIA:
            return PRA_PDL_NOSE_STD_C_COLD_WET;
        case PRA_PDL_NOSE_CHAR_UNKNOWN:
        default:
            return PRA_PDL_NOSE_REJECTED;
    }
}

double pra_pdl_nose_cauchy_water_ior(double wavelength_nm) {
    double um = clamp_u(wavelength_nm, 380.0, 750.0) * 1e-3;
    /* Two-term Cauchy dispersion equation for liquid water film */
    return 1.3242 + (0.00304 / (um * um));
}

double pra_pdl_nose_smith_geometry(double ndv, double ndl, double roughness) {
    double v = clamp_u(ndv, 1e-4, 1.0);
    double l = clamp_u(ndl, 1e-4, 1.0);
    double r = clamp_u(roughness, 0.02, 1.0);
    double k = ((r + 1.0) * (r + 1.0)) / 8.0;
    double g1_v = v / (v * (1.0 - k) + k);
    double g1_l = l / (l * (1.0 - k) + k);
    return g1_v * g1_l;
}

PraPdlNoseBrdfResult pra_pdl_nose_evaluate_brdf(
    PraPdlNoseBreedId id,
    double ndl,
    double ndv,
    double ndh,
    double ambient_humidity_norm
) {
    PraPdlNoseBrdfResult out;
    out.standard = pra_pdl_nose_classify_character(id);
    out.surface_temp_c = 0.0;
    out.moisture_film_um = 0.0;
    out.effective_roughness = 1.0;
    out.smith_ggx_specular = 0.0;
    out.mirror_catchlight_gain = 0.0;
    out.diffuse_keratin_r = 0.0;
    out.diffuse_keratin_g = 0.0;
    out.diffuse_keratin_b = 0.0;
    out.thin_film_ior_rgb[0] = 1.0;
    out.thin_film_ior_rgb[1] = 1.0;
    out.thin_film_ior_rgb[2] = 1.0;
    out.warm_and_dry = false;

    if (out.standard == PRA_PDL_NOSE_REJECTED) return out;

    double c_ndl = clamp_u(ndl, 0.0, 1.0);
    double c_ndv = clamp_u(ndv, 1e-3, 1.0);
    double c_ndh = clamp_u(ndh, 0.0, 1.0);
    double hum = clamp_u(ambient_humidity_norm, 0.0, 1.0);

    if (out.standard == PRA_PDL_NOSE_STD_A_WARM_DRY) {
        out.warm_and_dry = true;
        out.surface_temp_c = PRA_PDL_NOSE_WARM_TEMP_C - 0.15 * hum;
        out.moisture_film_um = 0.0;
        out.effective_roughness = PRA_PDL_NOSE_DRY_ROUGHNESS;
        double f0 = 0.048;
        double a = out.effective_roughness * out.effective_roughness;
        double a2 = a * a;
        double denom = (c_ndh * c_ndh) * (a2 - 1.0) + 1.0;
        double ndf = a2 / (M_PI * denom * denom + 1e-12);
        double geom = pra_pdl_nose_smith_geometry(c_ndv, c_ndl, out.effective_roughness);
        double fres = f0 + (1.0 - f0) * pow(1.0 - c_ndh, 5.0);
        out.smith_ggx_specular = (ndf * geom * fres) / (4.0 * c_ndv * fmax(c_ndl, 1e-3) + 1e-6);
        out.mirror_catchlight_gain = clamp_u(0.35 + 1.25 * out.smith_ggx_specular, 0.35, 1.85);
        out.diffuse_keratin_r = 0.082 * (0.35 + 0.65 * c_ndl);
        out.diffuse_keratin_g = 0.068 * (0.35 + 0.65 * c_ndl);
        out.diffuse_keratin_b = 0.062 * (0.35 + 0.65 * c_ndl);
        out.thin_film_ior_rgb[0] = 1.49; /* Dry keratin lipid index */
        out.thin_film_ior_rgb[1] = 1.50;
        out.thin_film_ior_rgb[2] = 1.51;
    } else {
        out.warm_and_dry = false;
        out.surface_temp_c = PRA_PDL_NOSE_COLD_TEMP_C - 1.8 * (1.0 - hum);
        out.moisture_film_um = 14.0 + 18.0 * hum;
        out.effective_roughness = PRA_PDL_NOSE_WET_ROUGHNESS;
        out.thin_film_ior_rgb[0] = pra_pdl_nose_cauchy_water_ior(650.0);
        out.thin_film_ior_rgb[1] = pra_pdl_nose_cauchy_water_ior(532.0);
        out.thin_film_ior_rgb[2] = pra_pdl_nose_cauchy_water_ior(460.0);
        double f0_water = pow((PRA_PDL_NOSE_WATER_IOR - 1.0) / (PRA_PDL_NOSE_WATER_IOR + 1.0), 2.0);
        double a = out.effective_roughness * out.effective_roughness;
        double a2 = a * a;
        double denom = (c_ndh * c_ndh) * (a2 - 1.0) + 1.0;
        double ndf = a2 / (M_PI * denom * denom + 1e-12);
        double geom = pra_pdl_nose_smith_geometry(c_ndv, c_ndl, out.effective_roughness);
        double fres = f0_water + (1.0 - f0_water) * pow(1.0 - c_ndh, 5.0);
        out.smith_ggx_specular = (ndf * geom * fres) / (4.0 * c_ndv * fmax(c_ndl, 1e-3) + 1e-6);
        out.mirror_catchlight_gain = clamp_u(0.15 + 0.90 * out.smith_ggx_specular, 0.15, 1.40);
        out.diffuse_keratin_r = 0.045 * (0.25 + 0.75 * c_ndl);
        out.diffuse_keratin_g = 0.048 * (0.25 + 0.75 * c_ndl);
        out.diffuse_keratin_b = 0.056 * (0.25 + 0.75 * c_ndl);
    }
    return out;
}

bool pra_pdl_nose_verify_segregation(PraPdlNoseBreedId id, const PraPdlNoseBrdfResult *res) {
    if (!res || res->standard == PRA_PDL_NOSE_REJECTED) return false;
    if (id == PRA_PDL_NOSE_CHAR_OLGA_OLIVIA) {
        return res->standard == PRA_PDL_NOSE_STD_C_COLD_WET && !res->warm_and_dry && res->moisture_film_um > 0.0;
    }
    return res->standard == PRA_PDL_NOSE_STD_A_WARM_DRY && res->warm_and_dry && res->moisture_film_um == 0.0;
}
