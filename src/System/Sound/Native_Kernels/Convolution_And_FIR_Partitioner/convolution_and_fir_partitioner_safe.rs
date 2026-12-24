// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — FIR Partitioned Convolution & Image-Source Safe Kernel (Rust)

#![allow(dead_code)]

use std::f64::consts::PI;

pub const SPEED_OF_SOUND_MPS: f64 = 343.2;

pub fn bessel_i0(x: f64) -> f64 {
    let mut sum = 1.0;
    let mut term = 1.0;
    let half_x = 0.5 * x;
    for k in 1..=25 {
        let r = half_x / (k as f64);
        term *= r * r;
        sum += term;
        if term < 1.0e-12 * sum { break; }
    }
    sum
}

pub fn kaiser_beta(stopband_db: f64) -> f64 {
    let a = stopband_db.clamp(10.0, 120.0);
    if a > 50.0 {
        0.1102 * (a - 8.7)
    } else if a >= 21.0 {
        0.5842 * (a - 21.0).powf(0.4) + 0.07886 * (a - 21.0)
    } else {
        0.0
    }
}

pub fn design_kaiser_lowpass(tap_count: usize, sample_rate_hz: f64, cutoff_hz: f64, stopband_db: f64) -> Vec<f32> {
    let mut n = tap_count.clamp(3, 511);
    if n % 2 == 0 { n -= 1; }
    let fs = sample_rate_hz.clamp(8000.0, 192000.0);
    let fc = cutoff_hz.clamp(20.0, fs * 0.48) / fs;
    let beta = kaiser_beta(stopband_db);
    let inv_i0 = 1.0 / bessel_i0(beta);
    let half = 0.5 * ((n - 1) as f64);

    let mut coeffs = Vec::with_capacity(n);
    let mut sum = 0.0;
    for i in 0..n {
        let m = (i as f64) - half;
        let sinc = if m.abs() < 1.0e-9 { 2.0 * fc } else { (2.0 * PI * fc * m).sin() / (PI * m) };
        let norm = m / half;
        let arg = 1.0 - norm * norm;
        let win = if arg > 0.0 { bessel_i0(beta * arg.sqrt()) * inv_i0 } else { inv_i0 };
        let h = sinc * win;
        coeffs.push(h);
        sum += h;
    }
    let scale = if sum.abs() > 1.0e-9 { 1.0 / sum } else { 1.0 };
    coeffs.into_iter().map(|v| (v * scale) as f32).collect()
}

#[derive(Debug, Clone, Copy)]
pub struct IsmRoom {
    pub length_m: f64,
    pub width_m: f64,
    pub height_m: f64,
    pub wall_absorption: [f64; 6],
}

#[derive(Debug, Clone, Copy)]
pub struct IsmTap {
    pub delay_s: f64,
    pub amplitude: f64,
    pub order: u32,
}

pub fn compute_ism_reflections(room: &IsmRoom, src: [f64; 3], dst: [f64; 3], max_order: i32) -> Vec<IsmTap> {
    let lx = room.length_m.clamp(2.0, 120.0);
    let ly = room.width_m.clamp(2.0, 120.0);
    let lz = room.height_m.clamp(2.0, 40.0);
    let order = max_order.clamp(0, 3);
    let r = |idx: usize| (1.0 - room.wall_absorption[idx].clamp(0.01, 0.99)).clamp(0.01, 0.99).sqrt();
    let (rx0, rx1, ry0, ry1, rz0, rz1) = (r(0), r(1), r(2), r(3), r(4), r(5));

    let mut taps = Vec::new();
    for nx in -order..=order {
        for ny in -order..=order {
            for nz in -order..=order {
                let ord = nx.abs() + ny.abs() + nz.abs();
                if ord > order { continue; }
                let ix = if (nx & 1) != 0 { ((nx + 1) as f64) * lx - src[0] } else { (nx as f64) * lx + src[0] };
                let iy = if (ny & 1) != 0 { ((ny + 1) as f64) * ly - src[1] } else { (ny as f64) * ly + src[1] };
                let iz = if (nz & 1) != 0 { ((nz + 1) as f64) * lz - src[2] } else { (nz as f64) * lz + src[2] };
                let dist = ((ix - dst[0]).powi(2) + (iy - dst[1]).powi(2) + (iz - dst[2]).powi(2)).sqrt().max(0.25);
                let bx0 = (nx - if nx > 0 { 1 } else { 0 }).abs() / 2 + if nx < 0 { 1 } else { 0 };
                let by0 = (ny - if ny > 0 { 1 } else { 0 }).abs() / 2 + if ny < 0 { 1 } else { 0 };
                let bz0 = (nz - if nz > 0 { 1 } else { 0 }).abs() / 2 + if nz < 0 { 1 } else { 0 };
                let gain = rx0.powi(bx0) * rx1.powi(nx.abs() - bx0)
                    * ry0.powi(by0) * ry1.powi(ny.abs() - by0)
                    * rz0.powi(bz0) * rz1.powi(nz.abs() - bz0)
                    / dist;
                taps.push(IsmTap { delay_s: dist / SPEED_OF_SOUND_MPS, amplitude: gain.clamp(0.0, 2.0), order: ord as u32 });
            }
        }
    }
    taps
}

pub struct PartitionPlan {
    pub ir_length: usize,
    pub block_size: usize,
    pub partition_count: usize,
    pub padded_fft_size: usize,
    pub estimated_macs_per_sample: f64,
}

pub fn plan_partitioning(ir_length: usize, block_size: usize) -> PartitionPlan {
    let b = block_size.max(32);
    let fft_n = (b * 2).next_power_of_two();
    let parts = ((ir_length + b - 1) / b).max(1);
    let macs = ((2.0 * (fft_n as f64) * (fft_n as f64).log2()) + (4.0 * (parts as f64) * (fft_n as f64))) / (b as f64);
    PartitionPlan { ir_length, block_size: b, partition_count: parts, padded_fft_size: fft_n, estimated_macs_per_sample: macs }
}
