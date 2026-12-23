// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Quadruped Gait, Head Stability & Jump Ballistics Kernel (Swift 5.9)

import Foundation

public enum PoodleLineage: Int {
    case abigayRoseKone = 0
    case anninneAmelia = 1
    case dymondDaisy = 2
    case abigailMarigold = 3
    case classicWhite = 4
    case babylonianOlgaOlivia = 90
    case babylonianPriscilla = 91

    public var isBabylonian: Bool {
        self == .babylonianOlgaOlivia || self == .babylonianPriscilla
    }

    public var gallopPeriodMs: Double {
        if isBabylonian { return 0.0 }
        return self == .abigailMarigold ? 300.0 : 400.0
    }
}

public enum GaitMode: Int {
    case idle, verySlowNyhabinghi, slowNyhabinghi, walk, trot, canter, gallop
}

public enum JumpKind: Int { case none, standing, forward, running }

public struct GaitMetrics {
    public let cyclePeriodMs: Double
    public let speedFtS: Double
    public let strideLengthFt: Double
    public let poodleYOffsetFt: Double
    public let riderYOffsetFt: Double
    public let headYOffsetFt: Double
    public let phase0To1: Double
    public let beatIndex: Int
    public let stepUnit0To15: Int
    public let footfallTriggered: Bool
}

public struct LandingTelemetry {
    public let touchdownVzFtS: Double
    public let forelimbImpulseNs: Double
    public let hindlimbImpulseNs: Double
    public let landingKineticJ: Double
}

public enum QuadrupedPhysics {
    public static let gravityFtS2 = 32.1740485564
    public static let ftToMeters = 0.3048
    public static let forelimbLoadFraction = 0.62
    public static let hindlimbLoadFraction = 0.38

    public static func computeApexFt(_ vz0: Double) -> Double {
        (vz0.isFinite && vz0 > 0.0) ? (vz0 * vz0) / (2.0 * gravityFtS2) : 0.0
    }

    public static func computeFlightTimeSec(_ vz0: Double) -> Double {
        (vz0.isFinite && vz0 > 0.0) ? (2.0 * vz0) / gravityFtS2 : 0.0
    }

    public static func evaluateGait(
        lineage: PoodleLineage, mode: GaitMode, elapsedMs: Double,
        prevElapsedMs: Double, riderLeanRatio: Double
    ) -> GaitMetrics? {
        guard !lineage.isBabylonian else { return nil }
        let period: Double
        switch mode {
        case .idle: period = 1000.0
        case .verySlowNyhabinghi: period = 1200.0
        case .slowNyhabinghi: period = 900.0
        case .walk: period = 680.0
        case .trot: period = 520.0
        case .canter: period = 450.0
        case .gallop: period = lineage.gallopPeriodMs
        }
        let scale = lineage == .abigailMarigold ? 1.12 : 1.0
        let speed: Double
        let amp: Double
        switch mode {
        case .idle: (speed, amp) = (0.0, 0.02)
        case .verySlowNyhabinghi: (speed, amp) = (2.4 * scale, 0.06)
        case .slowNyhabinghi: (speed, amp) = (4.2 * scale, 0.09)
        case .walk: (speed, amp) = (7.5 * scale, 0.14)
        case .trot: (speed, amp) = (12.0 * scale, 0.24)
        case .canter: (speed, amp) = (17.5 * scale, 0.34)
        case .gallop: (speed, amp) = (24.0 * scale, 0.46)
        }
        let phase = max(0.0, elapsedMs).truncatingRemainder(dividingBy: period) / period
        let prevPhase = max(0.0, prevElapsedMs).truncatingRemainder(dividingBy: period) / period
        let poodleY = amp * sin(2.0 * Double.pi * phase)
        let lean = min(1.0, max(0.0, riderLeanRatio))
        let beat: (Double) -> Int = { p in
            if mode == .gallop || mode == .canter { return p < 0.28 ? 1 : (p < 0.60 ? 2 : 3) }
            return min(4, Int(p * 4.0) + 1)
        }
        let bNow = beat(phase)
        let bPrev = beat(prevPhase)
        let stepUnit = min(15, max(0, Int(floor(phase * 16.0))))
        return GaitMetrics(
            cyclePeriodMs: period, speedFtS: speed, strideLengthFt: speed * period / 1000.0,
            poodleYOffsetFt: poodleY, riderYOffsetFt: poodleY - 0.38 * lean, headYOffsetFt: poodleY,
            phase0To1: phase, beatIndex: bNow, stepUnit0To15: stepUnit,
            footfallTriggered: mode != .idle && (bNow != bPrev || phase < prevPhase)
        )
    }
}
