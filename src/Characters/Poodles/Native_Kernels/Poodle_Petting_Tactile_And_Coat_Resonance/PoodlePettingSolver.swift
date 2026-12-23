// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodlePettingProfile {
    case unknown, abigay, anninneAmelia, dymond, abigail
}

public final class PoodlePettingSolver {
    public static let gainStdA: Double = 1.040
    public static let gainAbigail: Double = 1.050

    public let targetGain: Double
    private var dispMm: Double = 0.0
    private var velMmS: Double = 0.0

    public init(profile: PoodlePettingProfile) {
        switch profile {
        case .abigay, .anninneAmelia, .dymond: targetGain = Self.gainStdA
        case .abigail: targetGain = Self.gainAbigail
        case .unknown: targetGain = 0.0
        }
    }

    public func step(pressureN: Double, speedMps: Double, dtSec: Double) -> Double {
        guard targetGain > 0.0, dtSec > 0.0 else { return 0.0 }
        let dt = min(max(dtSec, 1e-6), 0.05)
        let p = min(max(pressureN, 0.0), 45.0)
        let v = min(max(abs(speedMps), 0.0), 2.5)
        let accel = 320.0 * (p / 1.65 - dispMm) - 34.0 * velMmS
        velMmS += accel * dt
        dispMm = min(max(dispMm + velMmS * dt, 0.0), 28.0)
        let excit = (v * 0.48 + 0.04) * (0.3 + 0.7 * (dispMm / 18.0))
        return targetGain * min(max(0.28 * excit, 0.0), 1.0)
    }
}
