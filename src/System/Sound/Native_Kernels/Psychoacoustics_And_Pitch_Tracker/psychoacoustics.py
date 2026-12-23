# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Psychoacoustics & YIN Pitch Tracker Kernel (Python 3)."""

from dataclasses import dataclass, field
import math
from typing import List, Sequence

BARK_BANDS = 24

ISO226_FREQ = (
    20.0, 25.0, 31.5, 40.0, 50.0, 63.0, 80.0, 100.0, 125.0, 160.0,
    200.0, 250.0, 315.0, 400.0, 500.0, 630.0, 800.0, 1000.0, 1250.0, 1600.0,
    2000.0, 2500.0, 3150.0, 4000.0, 5000.0, 6300.0, 8000.0, 10000.0, 12500.0,
)
ISO226_AF = (
    0.532, 0.506, 0.480, 0.455, 0.432, 0.409, 0.387, 0.367, 0.349, 0.330,
    0.315, 0.301, 0.288, 0.276, 0.267, 0.259, 0.253, 0.250, 0.246, 0.244,
    0.243, 0.243, 0.243, 0.242, 0.242, 0.245, 0.254, 0.271, 0.301,
)
ISO226_LU = (
    -31.6, -27.2, -23.0, -19.1, -15.9, -13.0, -10.3, -8.1, -6.2, -4.5,
    -3.1, -2.0, -1.1, -0.4, 0.0, 0.3, 0.5, 0.0, -2.7, -4.1,
    -1.0, 1.7, 2.5, 1.2, -2.1, -7.1, -11.2, -10.7, -3.1,
)
ISO226_TF = (
    78.5, 68.7, 59.5, 51.1, 44.0, 37.5, 31.5, 26.5, 22.1, 17.9,
    14.4, 11.4, 8.6, 6.2, 4.4, 3.0, 2.2, 2.4, 3.5, 1.7,
    -1.3, -4.2, -6.0, -5.4, -1.5, 6.0, 12.6, 13.9, 12.3,
)
BARK_CENTERS_HZ = (
    50.0, 150.0, 250.0, 350.0, 450.0, 570.0, 700.0, 840.0,
    1000.0, 1170.0, 1370.0, 1600.0, 1850.0, 2150.0, 2500.0, 2900.0,
    3400.0, 4000.0, 4800.0, 5800.0, 7000.0, 8500.0, 10500.0, 13500.0,
)


@dataclass
class PitchEstimate:
    frequency_hz: float = 0.0
    confidence: float = 0.0
    aperiodicity: float = 1.0
    voiced: bool = False


@dataclass
class MaskingProfile:
    band_power_db: List[float] = field(default_factory=lambda: [0.0] * BARK_BANDS)
    threshold_db: List[float] = field(default_factory=lambda: [0.0] * BARK_BANDS)
    smr_db: List[float] = field(default_factory=lambda: [0.0] * BARK_BANDS)
    total_loudness_sone: float = 0.0


def hz_to_bark(hz: float) -> float:
    if not math.isfinite(hz) or hz <= 0.0:
        return 0.0
    u = hz / 7500.0
    return 13.0 * math.atan(0.00076 * hz) + 3.5 * math.atan(u * u)


def bark_to_hz(bark: float) -> float:
    b = max(0.0, min(24.5, bark if math.isfinite(bark) else 0.0))
    hz = max(1.0, 600.0 * math.sinh(b / 6.0))
    for _ in range(8):
        f = hz_to_bark(hz) - b
        u = hz / 7500.0
        df = 0.00988 / (1.0 + (0.00076 * hz) ** 2) + (7.0 * u / 7500.0) / (1.0 + u ** 4)
        if abs(df) < 1e-12:
            break
        nxt = hz - f / df
        hz = nxt if nxt > 0.0 else hz * 0.5
    return hz


def hz_to_erb_rate(hz: float) -> float:
    return 0.0 if (not math.isfinite(hz) or hz <= 0.0) else 21.4 * math.log10(1.0 + 0.00437 * hz)


def erb_rate_to_hz(erb: float) -> float:
    e = max(0.0, min(45.0, erb if math.isfinite(erb) else 0.0))
    return (10.0 ** (e / 21.4) - 1.0) / 0.00437


def erb_bandwidth_hz(hz: float) -> float:
    return 24.7 * (0.00437 * (hz if math.isfinite(hz) and hz > 0.0 else 0.0) + 1.0)


def hz_to_mel(hz: float) -> float:
    return 0.0 if (not math.isfinite(hz) or hz <= 0.0) else 2595.0 * math.log10(1.0 + hz / 700.0)


def mel_to_hz(mel: float) -> float:
    m = mel if (math.isfinite(mel) and mel > 0.0) else 0.0
    return 700.0 * (10.0 ** (m / 2595.0) - 1.0)


def _iso_at_index(idx: int, phon: float) -> float:
    af, lu, tf = ISO226_AF[idx], ISO226_LU[idx], ISO226_TF[idx]
    ln = max(0.0, min(90.0, phon))
    bf = max(1e-12, 4.47e-3 * (10.0 ** (0.025 * ln) - 1.15) + (0.4 * 10.0 ** (((tf + lu) / 10.0) - 9.0)) ** af)
    return (10.0 / af) * math.log10(bf) - lu + 94.0


def iso226_spl_for_phon(freq_hz: float, phon: float) -> float:
    f = max(ISO226_FREQ[0], min(ISO226_FREQ[-1], freq_hz if math.isfinite(freq_hz) else 1000.0))
    lo = 0
    for i in range(len(ISO226_FREQ) - 1):
        if ISO226_FREQ[i] <= f <= ISO226_FREQ[i + 1]:
            lo = i
            break
    l0, l1 = math.log(ISO226_FREQ[lo]), math.log(ISO226_FREQ[lo + 1])
    t = (math.log(f) - l0) / (l1 - l0) if l1 > l0 else 0.0
    s0, s1 = _iso_at_index(lo, phon), _iso_at_index(lo + 1, phon)
    return s0 + (s1 - s0) * t


def phon_to_sone(phon: float) -> float:
    p = max(0.0, min(120.0, phon if math.isfinite(phon) else 0.0))
    return 2.0 ** ((p - 40.0) / 10.0) if p >= 40.0 else (p / 40.0) ** 2.642


def sone_to_phon(sone: float) -> float:
    if not math.isfinite(sone) or sone <= 0.0:
        return 0.0
    return 40.0 + 10.0 * math.log2(sone) if sone >= 1.0 else 40.0 * (sone ** (1.0 / 2.642))


def schroeder_spreading_db(dz_bark: float) -> float:
    dz = max(-24.0, min(24.0, dz_bark if math.isfinite(dz_bark) else 0.0)) + 0.474
    return 15.81 + 7.5 * dz - 17.5 * math.sqrt(1.0 + dz * dz)


def compute_bark_masking(band_energy: Sequence[float], abs_offset_db: float = 96.0) -> MaskingProfile:
    prof = MaskingProfile()
    spread = [0.0] * BARK_BANDS
    for i in range(BARK_BANDS):
        e = band_energy[i] if (i < len(band_energy) and math.isfinite(band_energy[i]) and band_energy[i] > 1e-18) else 1e-18
        prof.band_power_db[i] = 10.0 * math.log10(e) + abs_offset_db
    for j in range(BARK_BANDS):
        ej = band_energy[j] if (j < len(band_energy) and math.isfinite(band_energy[j]) and band_energy[j] > 0.0) else 0.0
        for i in range(BARK_BANDS):
            spread[i] += ej * (10.0 ** (schroeder_spreading_db(float(i - j)) / 10.0))
    sone_sum = 0.0
    for i in range(BARK_BANDS):
        mask_db = 10.0 * math.log10(max(1e-18, spread[i])) + abs_offset_db - 14.5
        abs_thr = iso226_spl_for_phon(BARK_CENTERS_HZ[i], 3.0)
        thr = max(mask_db, abs_thr)
        prof.threshold_db[i] = thr
        prof.smr_db[i] = prof.band_power_db[i] - thr
        excess = prof.band_power_db[i] - abs_thr
        if excess > 0.0:
            sone_sum += phon_to_sone(min(90.0, excess)) / 24.0
    prof.total_loudness_sone = sone_sum
    return prof


def estimate_pitch_yin(samples: Sequence[float], sample_rate: float,
                       min_hz: float = 60.0, max_hz: float = 1200.0, threshold: float = 0.15) -> PitchEstimate:
    if len(samples) < 64:
        return PitchEstimate()
    sr = max(8000.0, min(192000.0, sample_rate))
    f_lo = max(30.0, min(sr * 0.25, min_hz))
    f_hi = max(f_lo + 10.0, min(sr * 0.45, max_hz))
    thr = max(0.02, min(0.50, threshold))
    half = len(samples) // 2
    tau_min = max(2, int(math.floor(sr / f_hi)))
    tau_max = min(half - 1, int(math.ceil(sr / f_lo)))
    if tau_min >= tau_max:
        return PitchEstimate()

    cmnd = [1.0] * (tau_max + 1)
    running_sum = 0.0
    for tau in range(1, tau_max + 1):
        s = sum((samples[j] - samples[j + tau]) ** 2 for j in range(half))
        running_sum += s
        cmnd[tau] = (s * tau / running_sum) if running_sum > 1e-18 else 1.0

    best_tau, voiced = 0, False
    tau = tau_min
    while tau <= tau_max:
        if cmnd[tau] < thr:
            while tau + 1 <= tau_max and cmnd[tau + 1] < cmnd[tau]:
                tau += 1
            best_tau, voiced = tau, True
            break
        tau += 1
    if best_tau == 0:
        best_tau = min(range(tau_min, tau_max + 1), key=lambda t: cmnd[t])
        voiced = cmnd[best_tau] < thr * 1.5

    refined = float(best_tau)
    if tau_min < best_tau < tau_max:
        denom = 2.0 * (2.0 * cmnd[best_tau] - cmnd[best_tau + 1] - cmnd[best_tau - 1])
        if abs(denom) > 1e-12:
            shift = (cmnd[best_tau - 1] - cmnd[best_tau + 1]) / denom
            if abs(shift) <= 0.5:
                refined += shift
    aper = max(0.0, min(1.0, cmnd[best_tau]))
    return PitchEstimate(sr / refined if refined > 0.0 else 0.0, 1.0 - aper, aper, voiced)
