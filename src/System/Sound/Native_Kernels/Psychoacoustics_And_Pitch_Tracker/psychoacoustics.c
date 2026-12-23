/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Psychoacoustics & YIN Pitch Tracker Kernel (C11)
 */
#include "psychoacoustics.h"
#include <math.h>
#include <string.h>

static double clamp_d(double v, double lo, double hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
}

static const double kIso226Freq[PRA_ISO226_POINTS] = {
    20.0, 25.0, 31.5, 40.0, 50.0, 63.0, 80.0, 100.0, 125.0, 160.0,
    200.0, 250.0, 315.0, 400.0, 500.0, 630.0, 800.0, 1000.0, 1250.0, 1600.0,
    2000.0, 2500.0, 3150.0, 4000.0, 5000.0, 6300.0, 8000.0, 10000.0, 12500.0
};

static const double kIso226Af[PRA_ISO226_POINTS] = {
    0.532, 0.506, 0.480, 0.455, 0.432, 0.409, 0.387, 0.367, 0.349, 0.330,
    0.315, 0.301, 0.288, 0.276, 0.267, 0.259, 0.253, 0.250, 0.246, 0.244,
    0.243, 0.243, 0.243, 0.242, 0.242, 0.245, 0.254, 0.271, 0.301
};

static const double kIso226Lu[PRA_ISO226_POINTS] = {
    -31.6, -27.2, -23.0, -19.1, -15.9, -13.0, -10.3, -8.1, -6.2, -4.5,
    -3.1, -2.0, -1.1, -0.4, 0.0, 0.3, 0.5, 0.0, -2.7, -4.1,
    -1.0, 1.7, 2.5, 1.2, -2.1, -7.1, -11.2, -10.7, -3.1
};

static const double kIso226Tf[PRA_ISO226_POINTS] = {
    78.5, 68.7, 59.5, 51.1, 44.0, 37.5, 31.5, 26.5, 22.1, 17.9,
    14.4, 11.4, 8.6, 6.2, 4.4, 3.0, 2.2, 2.4, 3.5, 1.7,
    -1.3, -4.2, -6.0, -5.4, -1.5, 6.0, 12.6, 13.9, 12.3
};

static const double kBarkCentersHz[PRA_BARK_BANDS] = {
    50.0, 150.0, 250.0, 350.0, 450.0, 570.0, 700.0, 840.0,
    1000.0, 1170.0, 1370.0, 1600.0, 1850.0, 2150.0, 2500.0, 2900.0,
    3400.0, 4000.0, 4800.0, 5800.0, 7000.0, 8500.0, 10500.0, 13500.0
};

double pra_hz_to_bark(double hz) {
    if (!isfinite(hz) || hz <= 0.0) return 0.0;
    double khz = hz / 1000.0;
    return 13.0 * atan(0.76 * khz) + 3.5 * atan((hz / 7500.0) * (hz / 7500.0));
}

double pra_bark_to_hz(double bark) {
    double b = clamp_d(isfinite(bark) ? bark : 0.0, 0.0, 24.5);
    /* Newton-Raphson inversion of Zwicker formula */
    double hz = 600.0 * sinh(b / 6.0);
    if (hz < 1.0) hz = 1.0;
    for (int iter = 0; iter < 8; ++iter) {
        double f = pra_hz_to_bark(hz) - b;
        double d1 = (0.00988) / (1.0 + (0.00076 * hz) * (0.00076 * hz));
        double u = hz / 7500.0;
        double d2 = (7.0 * u / 7500.0) / (1.0 + u * u * u * u);
        double df = d1 + d2;
        if (fabs(df) < 1e-12) break;
        double next = hz - f / df;
        hz = (next > 0.0) ? next : (hz * 0.5);
    }
    return hz;
}

double pra_hz_to_erb_rate(double hz) {
    if (!isfinite(hz) || hz <= 0.0) return 0.0;
    return 21.4 * log10(1.0 + 0.00437 * hz);
}

double pra_erb_rate_to_hz(double erb_rate) {
    double e = clamp_d(isfinite(erb_rate) ? erb_rate : 0.0, 0.0, 45.0);
    return (pow(10.0, e / 21.4) - 1.0) / 0.00437;
}

double pra_erb_bandwidth_hz(double hz) {
    double f = (isfinite(hz) && hz > 0.0) ? hz : 0.0;
    return 24.7 * (0.00437 * f + 1.0);
}

double pra_hz_to_mel(double hz) {
    if (!isfinite(hz) || hz <= 0.0) return 0.0;
    return 2595.0 * log10(1.0 + hz / 700.0);
}

double pra_mel_to_hz(double mel) {
    double m = (isfinite(mel) && mel > 0.0) ? mel : 0.0;
    return 700.0 * (pow(10.0, m / 2595.0) - 1.0);
}

static double iso226_at_index(int idx, double phon) {
    double af = kIso226Af[idx];
    double lu = kIso226Lu[idx];
    double tf = kIso226Tf[idx];
    double ln = clamp_d(phon, 0.0, 90.0);
    double bf = 4.47e-3 * (pow(10.0, 0.025 * ln) - 1.15)
              + pow(0.4 * pow(10.0, ((tf + lu) / 10.0) - 9.0), af);
    if (bf <= 1e-12) bf = 1e-12;
    return (10.0 / af) * log10(bf) - lu + 94.0;
}

double pra_iso226_spl_for_phon(double freq_hz, double phon) {
    double f = clamp_d(isfinite(freq_hz) ? freq_hz : 1000.0,
                       kIso226Freq[0], kIso226Freq[PRA_ISO226_POINTS - 1]);
    int lo = 0;
    for (int i = 0; i < PRA_ISO226_POINTS - 1; ++i) {
        if (f >= kIso226Freq[i] && f <= kIso226Freq[i + 1]) {
            lo = i;
            break;
        }
    }
    double l0 = log(kIso226Freq[lo]);
    double l1 = log(kIso226Freq[lo + 1]);
    double t = (l1 > l0) ? ((log(f) - l0) / (l1 - l0)) : 0.0;
    double s0 = iso226_at_index(lo, phon);
    double s1 = iso226_at_index(lo + 1, phon);
    return s0 + (s1 - s0) * t;
}

double pra_iso226_equal_loudness_gain_db(double freq_hz, double ref_phon) {
    double spl_1k = pra_iso226_spl_for_phon(1000.0, ref_phon);
    double spl_f = pra_iso226_spl_for_phon(freq_hz, ref_phon);
    return spl_1k - spl_f;
}

double pra_phon_to_sone(double phon) {
    double p = clamp_d(isfinite(phon) ? phon : 0.0, 0.0, 120.0);
    if (p >= 40.0) {
        return pow(2.0, (p - 40.0) / 10.0);
    }
    return pow(p / 40.0, 2.642);
}

double pra_sone_to_phon(double sone) {
    double s = (isfinite(sone) && sone > 0.0) ? sone : 0.0;
    if (s <= 0.0) return 0.0;
    if (s >= 1.0) {
        return 40.0 + 10.0 * log2(s);
    }
    return 40.0 * pow(s, 1.0 / 2.642);
}

double pra_schroeder_spreading_db(double dz_bark) {
    double dz = clamp_d(isfinite(dz_bark) ? dz_bark : 0.0, -24.0, 24.0) + 0.474;
    return 15.81 + 7.5 * dz - 17.5 * sqrt(1.0 + dz * dz);
}

int pra_compute_bark_masking(const double *band_energy_linear,
                             double absolute_offset_db,
                             pra_masking_profile_t *out_profile) {
    if (!band_energy_linear || !out_profile) return -1;
    memset(out_profile, 0, sizeof(*out_profile));

    double spread_linear[PRA_BARK_BANDS];
    for (int i = 0; i < PRA_BARK_BANDS; ++i) {
        double e = (isfinite(band_energy_linear[i]) && band_energy_linear[i] > 1e-18)
                 ? band_energy_linear[i] : 1e-18;
        out_profile->band_power_db[i] = 10.0 * log10(e) + absolute_offset_db;
        spread_linear[i] = 0.0;
    }

    for (int j = 0; j < PRA_BARK_BANDS; ++j) {
        double ej = (isfinite(band_energy_linear[j]) && band_energy_linear[j] > 0.0)
                  ? band_energy_linear[j] : 0.0;
        for (int i = 0; i < PRA_BARK_BANDS; ++i) {
            double sp_db = pra_schroeder_spreading_db((double)(i - j));
            spread_linear[i] += ej * pow(10.0, sp_db / 10.0);
        }
    }

    double total_sone = 0.0;
    for (int i = 0; i < PRA_BARK_BANDS; ++i) {
        double mask_db = 10.0 * log10(spread_linear[i] > 1e-18 ? spread_linear[i] : 1e-18)
                       + absolute_offset_db - 14.5;
        double abs_thr = pra_iso226_spl_for_phon(kBarkCentersHz[i], 3.0);
        double thr = (mask_db > abs_thr) ? mask_db : abs_thr;
        out_profile->threshold_db[i] = thr;
        out_profile->smr_db[i] = out_profile->band_power_db[i] - thr;

        double excess = out_profile->band_power_db[i] - abs_thr;
        if (excess > 0.0) {
            total_sone += pra_phon_to_sone(clamp_d(excess, 0.0, 90.0)) / 24.0;
        }
    }
    out_profile->total_loudness_sone = total_sone;
    return 0;
}

int pra_yin_estimate_pitch(const double *samples, size_t count, double sample_rate,
                           double min_hz, double max_hz, double threshold,
                           pra_pitch_estimate_t *out_est) {
    if (!samples || !out_est || count < 64) return -1;
    memset(out_est, 0, sizeof(*out_est));

    double sr = clamp_d(sample_rate, 8000.0, 192000.0);
    double f_lo = clamp_d(min_hz, 30.0, sr * 0.25);
    double f_hi = clamp_d(max_hz, f_lo + 10.0, sr * 0.45);
    double thr = clamp_d(threshold, 0.02, 0.50);

    size_t half = count / 2;
    if (half > PRA_YIN_MAX_WINDOW / 2) half = PRA_YIN_MAX_WINDOW / 2;

    size_t tau_min = (size_t)floor(sr / f_hi);
    size_t tau_max = (size_t)ceil(sr / f_lo);
    if (tau_min < 2) tau_min = 2;
    if (tau_max >= half) tau_max = half - 1;
    if (tau_min >= tau_max) return -2;

    double cmnd[PRA_YIN_MAX_WINDOW / 2];
    cmnd[0] = 1.0;

    double running_sum = 0.0;
    for (size_t tau = 1; tau <= tau_max; ++tau) {
        double s = 0.0;
        for (size_t j = 0; j < half; ++j) {
            double d = samples[j] - samples[j + tau];
            s += d * d;
        }
        running_sum += s;
        cmnd[tau] = (running_sum > 1e-18) ? (s * (double)tau / running_sum) : 1.0;
    }

    size_t best_tau = 0;
    for (size_t tau = tau_min; tau <= tau_max; ++tau) {
        if (cmnd[tau] < thr) {
            while (tau + 1 <= tau_max && cmnd[tau + 1] < cmnd[tau]) {
                ++tau;
            }
            best_tau = tau;
            break;
        }
    }

    if (best_tau == 0) {
        /* Fallback to global minimum within [tau_min, tau_max] */
        double min_val = 2.0;
        for (size_t tau = tau_min; tau <= tau_max; ++tau) {
            if (cmnd[tau] < min_val) {
                min_val = cmnd[tau];
                best_tau = tau;
            }
        }
        out_est->voiced = (min_val < thr * 1.5) ? 1 : 0;
    } else {
        out_est->voiced = 1;
    }

    double refined_tau = (double)best_tau;
    if (best_tau > tau_min && best_tau < tau_max) {
        double s0 = cmnd[best_tau - 1];
        double s1 = cmnd[best_tau];
        double s2 = cmnd[best_tau + 1];
        double denom = 2.0 * (2.0 * s1 - s2 - s0);
        if (fabs(denom) > 1e-12) {
            double shift = (s0 - s2) / denom;
            if (fabs(shift) <= 0.5) refined_tau += shift;
        }
    }

    out_est->frequency_hz = (refined_tau > 0.0) ? (sr / refined_tau) : 0.0;
    out_est->aperiodicity = clamp_d(cmnd[best_tau], 0.0, 1.0);
    out_est->confidence = 1.0 - out_est->aperiodicity;
    return 0;
}

double pra_spectral_flatness_tonality(const double *mag_sq, size_t bins) {
    if (!mag_sq || bins == 0) return 0.0;
    double log_sum = 0.0;
    double lin_sum = 0.0;
    for (size_t i = 0; i < bins; ++i) {
        double v = (isfinite(mag_sq[i]) && mag_sq[i] > 1e-18) ? mag_sq[i] : 1e-18;
        log_sum += log(v);
        lin_sum += v;
    }
    double geo = exp(log_sum / (double)bins);
    double arith = lin_sum / (double)bins;
    if (arith <= 1e-18) return 0.0;
    double sfm_db = 10.0 * log10(geo / arith);
    return clamp_d(sfm_db / -60.0, 0.0, 1.0);
}
