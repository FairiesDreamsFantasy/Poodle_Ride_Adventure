// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodleGaitStandard { case stdA, stdAA }
public enum PoodleGaitRegime { case stand, nyhaVerySlow, nyhaSlow, gallop123 }

public struct QuadrupedGaitFrame {
    public let phaseNorm: Double
    public let stepUnit16: Int
    public let beat123: Int
    public let poodleYOffset: Double
    public let headYOffset: Double
}

public final class PoodleQuadrupedGaitSolver {
    private let stdMode: PoodleGaitStandard
    private var phaseNorm: Double = 0.0

    public init(stdMode: PoodleGaitStandard) {
        self.stdMode = stdMode
    }

    public func advance(regime: PoodleGaitRegime, dtMs: Double) -> QuadrupedGaitFrame {
        let period: Double
        switch regime {
        case .nyhaVerySlow: period = 1180.0
        case .nyhaSlow: period = 820.0
        case .gallop123: period = (stdMode == .stdAA) ? 300.0 : 400.0
        case .stand: period = 1600.0
        }
        phaseNorm = (phaseNorm + max(0.0, dtMs) / period).truncatingRemainder(dividingBy: 1.0)
        let unit16 = Int(floor(phaseNorm * 16.0)) & 15
        let beat = phaseNorm >= (2.0 / 3.0) ? 3 : (phaseNorm >= (1.0 / 3.0) ? 2 : 1)
        let y: Double = (regime == .gallop123)
            ? 3.20 * (0.68 * sin(2.0 * Double.pi * phaseNorm) + 0.32 * sin(6.0 * Double.pi * phaseNorm - 0.22))
            : 0.40 * sin(2.0 * Double.pi * phaseNorm)
        return QuadrupedGaitFrame(phaseNorm: phaseNorm, stepUnit16: unit16, beat123: beat, poodleYOffset: y, headYOffset: y)
    }
}
