// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodleCharmGeometry {
    case roundTag, horizontalDiamond, heartMedallion, marigoldCrest
}

public final class PoodleAccessoriesSolver {
    public static let gravityMps2: Double = 9.80665
    public static let diamondAspect: Double = 1.6250
    public static let maxClaspLoadN: Double = 280.0

    private let pivotLenM: Double
    private let massKg: Double
    private let dragCoeff: Double
    public private(set) var angleRad: Double = 0.0
    public private(set) var omegaRadS: Double = 0.0
    public private(set) var claspTensionN: Double = 0.0

    public init(geometry: PoodleCharmGeometry, pivotLenM: Double, massKg: Double) {
        self.pivotLenM = min(max(pivotLenM, 0.02), 0.25)
        self.massKg = min(max(massKg, 0.005), 0.50)
        self.dragCoeff = (geometry == .horizontalDiamond) ? 1.12 : 1.05
    }

    private func alpha(th: Double, om: Double, ax: Double, ay: Double, wind: Double) -> Double {
        let gEff = max(1.0, Self.gravityMps2 + ay)
        let relV = pivotLenM * om - wind * cos(th)
        let aero = (0.5 * 1.225 * dragCoeff * 0.00038 * relV * abs(relV)) / (massKg * pivotLenM)
        return -(gEff / pivotLenM) * sin(th) - (ax / pivotLenM) * cos(th) - aero - 4.2 * om
    }

    public func stepRK4(dtSec: Double, ax: Double, ay: Double, wind: Double, gripN: Double) -> Double {
        let dt = min(max(dtSec, 1e-6), 0.05)
        let th = angleRad, om = omegaRadS
        let k1t = om, k1o = alpha(th: th, om: om, ax: ax, ay: ay, wind: wind)
        let k2t = om + 0.5 * dt * k1o, k2o = alpha(th: th + 0.5 * dt * k1t, om: k2t, ax: ax, ay: ay, wind: wind)
        let k3t = om + 0.5 * dt * k2o, k3o = alpha(th: th + 0.5 * dt * k2t, om: k3t, ax: ax, ay: ay, wind: wind)
        let k4t = om + dt * k3o, k4o = alpha(th: th + dt * k3t, om: k4t, ax: ax, ay: ay, wind: wind)
        angleRad = min(max(th + (dt / 6.0) * (k1t + 2.0 * k2t + 2.0 * k3t + k4t), -1.35), 1.35)
        omegaRadS = om + (dt / 6.0) * (k1o + 2.0 * k2o + 2.0 * k3o + k4o)
        let vsq = (pivotLenM * omegaRadS) * (pivotLenM * omegaRadS)
        claspTensionN = max(0.0, massKg * (Self.gravityMps2 * cos(angleRad) + vsq / pivotLenM)) + max(0.0, gripN)
        return angleRad
    }
}
