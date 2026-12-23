// SPDX-License-Identifier: GPL-3.0-or-later
// ParticleFluidKernel.swift — Swift bounded particle envelope & drag kernel

import Foundation

public enum ParticleFluidKernel {
    public static func particleAlpha(ageSec: Double, lifeSec: Double) -> Double {
        guard lifeSec > 1e-9 else { return 0.0 }
        let t = ageSec / lifeSec
        guard t > 0.0 && t < 1.0 else { return 0.0 }
        return t < 0.15 ? (t / 0.15) : max(0.0, 1.0 - (t - 0.15) / 0.85)
    }

    public static func dragStep(v: Double, wind: Double, drag: Double, dt: Double) -> Double {
        v - drag * (v - wind) * dt
    }
}
