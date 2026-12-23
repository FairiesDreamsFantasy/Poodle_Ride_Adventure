/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_PALETTE_OKLAB_H
#define PRA_PDL_PALETTE_OKLAB_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef struct PraPdlPalRgb {
    double r;
    double g;
    double b;
} PraPdlPalRgb;

typedef struct PraPdlPalOklab {
    double L;
    double a;
    double b;
} PraPdlPalOklab;

typedef struct PraPdlPalSwatch {
    uint32_t hex_coat;
    uint32_t hex_skin;
    uint32_t hex_accent;
    uint32_t hex_nose;
    double yellow_undertone_shift;
    bool night_blue_attenuated;
} PraPdlPalSwatch;

double pra_pdl_pal_srgb_to_linear(double c);
double pra_pdl_pal_linear_to_srgb(double l);
PraPdlPalRgb pra_pdl_pal_hex_to_rgb(uint32_t rgb_hex);
uint32_t pra_pdl_pal_rgb_to_hex(PraPdlPalRgb c);
PraPdlPalOklab pra_pdl_pal_srgb_to_oklab(PraPdlPalRgb srgb);
PraPdlPalRgb pra_pdl_pal_oklab_to_srgb(PraPdlPalOklab lab);
PraPdlPalRgb pra_pdl_pal_oklab_lerp(PraPdlPalRgb a, PraPdlPalRgb b, double t);
double pra_pdl_pal_delta_e_oklab(PraPdlPalRgb a, PraPdlPalRgb b);
double pra_pdl_pal_relative_luminance(PraPdlPalRgb srgb);
double pra_pdl_pal_wcag_contrast(PraPdlPalRgb fg, PraPdlPalRgb bg);
bool pra_pdl_pal_is_night_wellness_window(uint32_t hour_24);
PraPdlPalRgb pra_pdl_pal_apply_night_filter(PraPdlPalRgb srgb, uint32_t hour_24);
PraPdlPalSwatch pra_pdl_pal_get_swatch(uint32_t poodle_id, uint32_t hour_24);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_PALETTE_OKLAB_H */
