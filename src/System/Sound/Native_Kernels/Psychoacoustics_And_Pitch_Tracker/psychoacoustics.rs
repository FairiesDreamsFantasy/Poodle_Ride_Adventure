// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Psychoacoustics & YIN Pitch Tracker Kernel (Rust)

pub const BARK_BANDS: usize = 24;
pub const ISO226_POINTS: usize = 29;

const ISO226_FREQ: [f64; ISO226_POINTS] = [
    20.0, 25.0, 31.5, 40.0, 50.0, 63.0, 80.0, 100.0, 125.0, 160.0,
    200.0, 250.0, 315.0, 400.0, 500.0, 630.0, 800.0, 1000.0, 1250.0, 1600.0,
    2000.0, 2500.0, 3150.0, 4000.0, 5000.0, 6300.0, 8000.0, 10000.0, 12500.0,
];

const ISO226_AF: [f64; ISO226_POINTS] = [
    0.532, 0.506, 0.480, 0.455, 0.432, 0.409, 0.387, 0.367, 0.349, 0.330,
    0.315, 0.301, 0.288, 0.276, 0.267, 0.259, 0.253, 0.250, 0.246, 0.244,
    0.243, 0.243, 0.243, 0.242, 0.242, 0.245, 0.254, 0.271, 0.301,
];

const ISO226_LU: [f64; ISO226_POINTS] = [
    -31.6, -27.2, -23.0, -19.1, -15.9, -13.0, -10.3, -8.1, -6.2, -4.5,
    -3.1, -2.0, -1.1, -0.4, 0.0, 0.3, 0.5, 0.0, -2.7, -4.1,
    -1.0, 1.7, 2.5, 1.2, -2.1, -7.1, -11.2, -10.7, -3.1,
];

const ISO226_TF: [f64; ISO226_POINTS] = [
    78.5, 68.7, 59.5, 51.1, 44.0, 37.5, 31.5, 26.5, 22.1, 17.9,
    14.4, 11.4, 8.6, 6.2, 4.4, 3.0, 2.2, 2.4, 3.5, 1.7,
    -1.3, -4.2, -6.0, -5.4, -1.5, 6.0, 12.6, 13.9, 12.3,
];

const BARK_CENTERS_HZ: [f64; BARK_BANDS] = [
    50.0, 150.0, 250.0, 350.0, 450.0, 570.0, 700.0, 840.0,
    1000.0, 1170.0, 1370.0, 1600.0, 1850.0, 2150.0, 2500.0, 2900.0,
    3400.0, 4000.0, 4800.0, 5800.0, 7000.0, 8500.0, 10500.0, 13500.0,
];

#[derive(Clone, Debug, Default)]
pub struct PitchEstimate {
    pub frequency_hz: f64,
    pub confidence: f64,
    pub aperiodicity: f64,
    pub voiced: bool,
}

#[derive(Clone, Debug)]
pub struct MaskingProfile {
    pub band_power_db: [f64; BARK_BANDS],
    pub threshold_db: [f64; BARK_BANDS],
    pub smr_db: [f64; BARK_BANDS],
    pub total_loudness_sone: f64,
}

pub fn hz_to_bark(hz: f64) -> f64 {
    if !hz.is_finite() || hz <= 0.0 { return 0.0; }
    let u = hz / 7500.0;
    13.0 * (0.00076 * hz).atan() + 3.5 * (u * u).atan()
}

pub fn bark_to_hz(bark: f64) -> f64 {
    let b = if bark.is_finite() { bark.clamp(0.0, 24.5) } else { 0.0 };
    let mut hz = (600.0 * (b / 6.0).sinh()).max(1.0);
    for _ in 0..8 {
        let f = hz_to_bark(hz) - b;
        let u = hz / 7500.0;
        let df = 0.00988 / (1.0 + (0.00076 * hz).powi(2)) + (7.0 * u / 7500.0) / (1.0 + u.powi(4));
        if df.abs() < 1e-12 { break; }
        let next = hz - f / df;
        hz = if next > 0.0 { next } else { hz * 0.5 };
    }
    hz
}

pub fn hz_to_erb_rate(hz: f64) -> f64 {
    if !hz.is_finite() || hz <= 0.0 { 0.0 } else { 21.4 * (1.0 + 0.00437 * hz).log10() }
}

pub fn erb_rate_to_hz(erb: f64) -> f64 {
    let e = if erb.is_finite() { erb.clamp(0.0, 45.0) } else { 0.0 };
    (10.0_f64.powf(e / 21.4) - 1.0) / 0.00437
}

pub fn erb_bandwidth_hz(hz: f64) -> f64 {
    24.7 * (0.00437 * (if hz.is_finite() && hz > 0.0 { hz } else { 0.0 }) + 1.0)
}

pub fn hz_to_mel(hz: f64) -> f64 {
    if !hz.is_finite() || hz <= 0.0 { 0.0 } else { 2595.0 * (1.0 + hz / 700.0).log10() }
}

pub fn mel_to_hz(mel: f64) -> f64 {
    let m = if mel.is_finite() && mel > 0.0 { mel } else { 0.0 };
    700.0 * (10.0_f64.powf(m / 2595.0) - 1.0)
}

fn iso_at_index(idx: usize, phon: f64) -> f64 {
    let (af, lu, tf) = (ISO226_AF[idx], ISO226_LU[idx], ISO226_TF[idx]);
    let ln = phon.clamp(0.0, 90.0);
    let bf = (4.47e-3 * (10.0_f64.powf(0.025 * ln) - 1.15)
        + (0.4 * 10.0_f64.powf(((tf + lu) / 10.0) - 9.0)).powf(af))
        .max(1e-12);
    (10.0 / af) * bf.log10() - lu + 94.0
}

pub fn iso226_spl_for_phon(freq_hz: f64, phon: f64) -> f64 {
    let f = if freq_hz.is_finite() {
        freq_hz.clamp(ISO226_FREQ[0], ISO226_FREQ[ISO226_POINTS - 1])
    } else {
        1000.0
    };
    let mut lo = 0;
    for i in 0..(ISO226_POINTS - 1) {
        if f >= ISO226_FREQ[i] && f <= ISO226_FREQ[i + 1] {
            lo = i;
            break;
        }
    }
    let (l0, l1) = (ISO226_FREQ[lo].ln(), ISO226_FREQ[lo + 1].ln());
    let t = if l1 > l0 { (f.ln() - l0) / (l1 - l0) } else { 0.0 };
    let (s0, s1) = (iso_at_index(lo, phon), iso_at_index(lo + 1, phon));
    s0 + (s1 - s0) * t
}

pub fn phon_to_sone(phon: f64) -> f64 {
    let p = if phon.is_finite() { phon.clamp(0.0, 120.0) } else { 0.0 };
    if p >= 40.0 { 2.0_f64.powf((p - 40.0) / 10.0) } else { (p / 40.0).powf(2.642) }
}

pub fn sone_to_phon(sone: f64) -> f64 {
    if !sone.is_finite() || sone <= 0.0 { return 0.0; }
    if sone >= 1.0 { 40.0 + 10.0 * sone.log2() } else { 40.0 * sone.powf(1.0 / 2.642) }
}

pub fn schroeder_spreading_db(dz_bark: f64) -> f64 {
    let dz = (if dz_bark.is_finite() { dz_bark.clamp(-24.0, 24.0) } else { 0.0 }) + 0.474;
    15.81 + 7.5 * dz - 17.5 * (1.0 + dz * dz).sqrt()
}

pub fn compute_bark_masking(band_energy: &[f64; BARK_BANDS], abs_offset_db: f64) -> MaskingProfile {
    let mut out = MaskingProfile {
        band_power_db: [0.0; BARK_BANDS],
        threshold_db: [0.0; BARK_BANDS],
        smr_db: [0.0; BARK_BANDS],
        total_loudness_sone: 0.0,
    };
    let mut spread = [0.0f64; BARK_BANDS];
    for i in 0..BARK_BANDS {
        let e = if band_energy[i].is_finite() && band_energy[i] > 1e-18 { band_energy[i] } else { 1e-18 };
        out.band_power_db[i] = 10.0 * e.log10() + abs_offset_db;
    }
    for j in 0..BARK_BANDS {
        let ej = if band_energy[j].is_finite() && band_energy[j] > 0.0 { band_energy[j] } else { 0.0 };
        for i in 0..BARK_BANDS {
            spread[i] += ej * 10.0_f64.powf(schroeder_spreading_db(i as f64 - j as f64) / 10.0);
        }
    }
    let mut sone_sum = 0.0;
    for i in 0..BARK_BANDS {
        let mask_db = 10.0 * spread[i].max(1e-18).log10() + abs_offset_db - 14.5;
        let abs_thr = iso226_spl_for_phon(BARK_CENTERS_HZ[i], 3.0);
        let thr = mask_db.max(abs_thr);
        out.threshold_db[i] = thr;
        out.smr_db[i] = out.band_power_db[i] - thr;
        let excess = out.band_power_db[i] - abs_thr;
        if excess > 0.0 { sone_sum += phon_to_sone(excess.clamp(0.0, 90.0)) / 24.0; }
    }
    out.total_loudness_sone = sone_sum;
    out
}

pub fn estimate_pitch_yin(samples: &[f64], sample_rate: f64, min_hz: f64, max_hz: f64, threshold: f64) -> PitchEstimate {
    if samples.len() < 64 { return PitchEstimate::default(); }
    let sr = sample_rate.clamp(8000.0, 192000.0);
    let f_lo = min_hz.clamp(30.0, sr * 0.25);
    let f_hi = max_hz.clamp(f_lo + 10.0, sr * 0.45);
    let thr = threshold.clamp(0.02, 0.50);
    let half = samples.len() / 2;
    let tau_min = (sr / f_hi).floor().max(2.0) as usize;
    let tau_max = ((sr / f_lo).ceil() as usize).min(half - 1);
    if tau_min >= tau_max { return PitchEstimate::default(); }

    let mut cmnd = vec![1.0; tau_max + 1];
    let mut running_sum = 0.0;
    for tau in 1..=tau_max {
        let mut s = 0.0;
        for j in 0..half {
            let d = samples[j] - samples[j + tau];
            s += d * d;
        }
        running_sum += s;
        cmnd[tau] = if running_sum > 1e-18 { s * (tau as f64) / running_sum } else { 1.0 };
    }

    let mut best_tau = 0usize;
    let mut voiced = false;
    let mut tau = tau_min;
    while tau <= tau_max {
        if cmnd[tau] < thr {
            while tau + 1 <= tau_max && cmnd[tau + 1] < cmnd[tau] { tau += 1; }
            best_tau = tau;
            voiced = true;
            break;
        }
        tau += 1;
    }
    if best_tau == 0 {
        let mut min_val = 2.0;
        for t in tau_min..=tau_max {
            if cmnd[t] < min_val { min_val = cmnd[t]; best_tau = t; }
        }
        voiced = min_val < thr * 1.5;
    }

    let mut refined = best_tau as f64;
    if best_tau > tau_min && best_tau < tau_max {
        let denom = 2.0 * (2.0 * cmnd[best_tau] - cmnd[best_tau + 1] - cmnd[best_tau - 1]);
        if denom.abs() > 1e-12 {
            let shift = (cmnd[best_tau - 1] - cmnd[best_tau + 1]) / denom;
            if shift.abs() <= 0.5 { refined += shift; }
        }
    }
    let aper = cmnd[best_tau].clamp(0.0, 1.0);
    PitchEstimate { frequency_hz: if refined > 0.0 { sr / refined } else { 0.0 }, confidence: 1.0 - aper, aperiodicity: aper, voiced }
}
