/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "palette_oklab.h"

#include <math.h>

static double clamp01_p(double v) {
    if (v < 0.0) return 0.0;
    if (v > 1.0) return 1.0;
    return v;
}

double pra_pdl_pal_srgb_to_linear(double c) {
    double x = clamp01_p(c);
    return (x <= 0.04045) ? (x / 12.92) : pow((x + 0.055) / 1.055, 2.4);
}

double pra_pdl_pal_linear_to_srgb(double l) {
    double x = clamp01_p(l);
    return (x <= 0.0031308) ? (12.92 * x) : (1.055 * pow(x, 1.0 / 2.4) - 0.055);
}

PraPdlPalRgb pra_pdl_pal_hex_to_rgb(uint32_t rgb_hex) {
    PraPdlPalRgb out;
    out.r = (double)((rgb_hex >> 16) & 0xFFu) / 255.0;
    out.g = (double)((rgb_hex >> 8) & 0xFFu) / 255.0;
    out.b = (double)(rgb_hex & 0xFFu) / 255.0;
    return out;
}

uint32_t pra_pdl_pal_rgb_to_hex(PraPdlPalRgb c) {
    uint32_t r = (uint32_t)llround(clamp01_p(c.r) * 255.0);
    uint32_t g = (uint32_t)llround(clamp01_p(c.g) * 255.0);
    uint32_t b = (uint32_t)llround(clamp01_p(c.b) * 255.0);
    return (r << 16) | (g << 8) | b;
}

PraPdlPalOklab pra_pdl_pal_srgb_to_oklab(PraPdlPalRgb srgb) {
    double r = pra_pdl_pal_srgb_to_linear(srgb.r);
    double g = pra_pdl_pal_srgb_to_linear(srgb.g);
    double b = pra_pdl_pal_srgb_to_linear(srgb.b);

    double l = cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    double m = cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    double s = cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

    PraPdlPalOklab lab;
    lab.L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
    lab.a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
    lab.b = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    return lab;
}

PraPdlPalRgb pra_pdl_pal_oklab_to_srgb(PraPdlPalOklab lab) {
    double l_ = lab.L + 0.3963377774 * lab.a + 0.2158037573 * lab.b;
    double m_ = lab.L - 0.1055613458 * lab.a - 0.0638541728 * lab.b;
    double s_ = lab.L - 0.0894841775 * lab.a - 1.2914855480 * lab.b;

    double l = l_ * l_ * l_;
    double m = m_ * m_ * m_;
    double s = s_ * s_ * s_;

    double r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
    double g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
    double b = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

    PraPdlPalRgb out;
    out.r = pra_pdl_pal_linear_to_srgb(r);
    out.g = pra_pdl_pal_linear_to_srgb(g);
    out.b = pra_pdl_pal_linear_to_srgb(b);
    return out;
}

PraPdlPalRgb pra_pdl_pal_oklab_lerp(PraPdlPalRgb a, PraPdlPalRgb b, double t) {
    double u = clamp01_p(t);
    PraPdlPalOklab la = pra_pdl_pal_srgb_to_oklab(a);
    PraPdlPalOklab lb = pra_pdl_pal_srgb_to_oklab(b);
    PraPdlPalOklab lm = {
        la.L + (lb.L - la.L) * u,
        la.a + (lb.a - la.a) * u,
        la.b + (lb.b - la.b) * u
    };
    return pra_pdl_pal_oklab_to_srgb(lm);
}

double pra_pdl_pal_delta_e_oklab(PraPdlPalRgb a, PraPdlPalRgb b) {
    PraPdlPalOklab la = pra_pdl_pal_srgb_to_oklab(a);
    PraPdlPalOklab lb = pra_pdl_pal_srgb_to_oklab(b);
    double dL = la.L - lb.L;
    double da = la.a - lb.a;
    double db = la.b - lb.b;
    return sqrt(dL * dL + da * da + db * db);
}

double pra_pdl_pal_relative_luminance(PraPdlPalRgb srgb) {
    double r = pra_pdl_pal_srgb_to_linear(srgb.r);
    double g = pra_pdl_pal_srgb_to_linear(srgb.g);
    double b = pra_pdl_pal_srgb_to_linear(srgb.b);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

double pra_pdl_pal_wcag_contrast(PraPdlPalRgb fg, PraPdlPalRgb bg) {
    double l1 = pra_pdl_pal_relative_luminance(fg);
    double l2 = pra_pdl_pal_relative_luminance(bg);
    double hi = (l1 > l2) ? l1 : l2;
    double lo = (l1 < l2) ? l1 : l2;
    return (hi + 0.05) / (lo + 0.05);
}

bool pra_pdl_pal_is_night_wellness_window(uint32_t hour_24) {
    uint32_t h = hour_24 % 24u;
    /* Sacred Night Mode timing window: 16:00 through 03:00 */
    return (h >= 16u || h < 3u);
}

PraPdlPalRgb pra_pdl_pal_apply_night_filter(PraPdlPalRgb srgb, uint32_t hour_24) {
    if (!pra_pdl_pal_is_night_wellness_window(hour_24)) return srgb;
    double rl = pra_pdl_pal_srgb_to_linear(srgb.r) * 1.02;
    double gl = pra_pdl_pal_srgb_to_linear(srgb.g) * 0.92;
    double bl = pra_pdl_pal_srgb_to_linear(srgb.b) * 0.68;
    PraPdlPalRgb out = {
        pra_pdl_pal_linear_to_srgb(rl),
        pra_pdl_pal_linear_to_srgb(gl),
        pra_pdl_pal_linear_to_srgb(bl)
    };
    return out;
}

PraPdlPalSwatch pra_pdl_pal_get_swatch(uint32_t poodle_id, uint32_t hour_24) {
    PraPdlPalSwatch s = {0u, 0u, 0u, 0u, 0.0, pra_pdl_pal_is_night_wellness_window(hour_24)};
    switch (poodle_id) {
        case 1u: /* Abigay Rose Kone */
            s.hex_coat = 0xF8F4F0u; s.hex_skin = 0xEEC4A8u; s.hex_accent = 0xE8B4B8u; s.hex_nose = 0x241E1Eu;
            break;
        case 2u: /* Anninne-Amelia Rose Julisus (shiny tan + dark red-orange pads) */
            s.hex_coat = 0xEDE0D4u; s.hex_skin = 0xD2A072u; s.hex_accent = 0xB83A14u; s.hex_nose = 0x261B17u;
            break;
        case 3u: /* Dymond Daisy Qin-Reynolds (peach + 10% yellow undertone) */
            s.hex_coat = 0xF7EDE2u; s.hex_skin = 0xFED6AAu; s.hex_accent = 0xF2D479u; s.hex_nose = 0x28201Eu;
            s.yellow_undertone_shift = 0.10;
            break;
        case 4u: /* Abigail Marigold Kenyatta (cream/marigold + peach skin) */
            s.hex_coat = 0xF3E2BAu; s.hex_skin = 0xFFD5B8u; s.hex_accent = 0xE2A83Cu; s.hex_nose = 0x261F1Cu;
            break;
        default:
            break;
    }
    if (s.night_blue_attenuated && poodle_id >= 1u && poodle_id <= 4u) {
        s.hex_coat = pra_pdl_pal_rgb_to_hex(pra_pdl_pal_apply_night_filter(pra_pdl_pal_hex_to_rgb(s.hex_coat), hour_24));
    }
    return s;
}
