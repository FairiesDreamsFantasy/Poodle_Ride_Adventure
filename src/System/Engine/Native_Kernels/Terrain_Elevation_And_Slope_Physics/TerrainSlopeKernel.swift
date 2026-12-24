// SPDX-License-Identifier: GPL-3.0-or-later
// TerrainSlopeKernel.swift — Swift bilinear terrain & 19.5-ft Sky Ramp solver

import Foundation

public enum TerrainSlopeKernel {
    public static let skyRampWidthFt: Double = 19.5
    public static let maxClimbableSlopeDeg: Double = 38.0

    public static func withinSkyRampWidth(wxFt: Double, centerXFt: Double) -> Bool {
        abs(wxFt - centerXFt) <= 0.5 * skyRampWidthFt
    }

    public static func bilinearZ(z00: Double, z10: Double, z01: Double, z11: Double, u: Double, v: Double) -> Double {
        let z0 = z00 + (z10 - z00) * u
        let z1 = z01 + (z11 - z01) * u
        return z0 + (z1 - z0) * v
    }
}
