// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum DriftSeverity: UInt8 {
    case none = 0
    case watch = 1
    case warning = 2
    case critical = 3
}

public struct InvariantSnapshot {
    public var abigayBarkGain: Double = 0.5125
    public var stdAPetGain: Double = 1.040
    public var abigailPetGain: Double = 1.050
    public var stdAGallopMs: Double = 400.0
    public var stdAAGallopMs: Double = 300.0
    public var skyRampWidthFt: Double = 19.5
    public var anninneTailDeg: Double = 45.0
    public var headYOffset: Double = 0.0
    public var poodleYOffset: Double = 0.0
    public var riderYOffset: Double = 0.0
    public var hudTopPx: Double = 0.0
    public var canvasTopPx: Double = 64.0
    public var startLevelId: UInt32 = 0
}

public struct InvariantAudit {
    public var violationMask: UInt32
    public var violationCount: UInt32
    public var severity: DriftSeverity
    public var maxRelativeError: Double
}

public struct CusumDetector {
    public var targetMean: Double
    public var allowanceK: Double
    public var thresholdH: Double
    public private(set) var sPos: Double = 0.0
    public private(set) var sNeg: Double = 0.0
    public private(set) var sampleCount: UInt64 = 0
    public private(set) var alarmCount: UInt32 = 0

    public init(targetMean: Double = 0.0, allowanceK: Double = 0.5, thresholdH: Double = 5.0) {
        self.targetMean = targetMean.isFinite ? targetMean : 0.0
        self.allowanceK = (allowanceK.isFinite && allowanceK >= 0.0) ? allowanceK : 0.5
        self.thresholdH = (thresholdH.isFinite && thresholdH > 0.0) ? thresholdH : 5.0
    }

    public mutating func reset() {
        sPos = 0.0
        sNeg = 0.0
    }

    public mutating func update(_ sample: Double) -> DriftSeverity {
        guard sample.isFinite else { return .critical }
        let diff = sample - targetMean
        sPos = max(0.0, sPos + diff - allowanceK)
        sNeg = max(0.0, sNeg - diff - allowanceK)
        sampleCount += 1
        let peak = max(sPos, sNeg)
        if peak >= thresholdH {
            alarmCount += 1
            return .critical
        }
        if peak >= thresholdH * 0.70 { return .warning }
        if peak >= thresholdH * 0.40 { return .watch }
        return .none
    }
}

public struct EwmaChart {
    public let lambda: Double
    public let controlSigma: Double
    public private(set) var mean: Double = 0.0
    public private(set) var varianceEma: Double = 1e-6
    public private(set) var sampleCount: UInt64 = 0
    private var initialized: Bool = false

    public init(lambda: Double = 0.2, controlSigma: Double = 3.0) {
        self.lambda = min(0.95, max(0.01, lambda.isFinite ? lambda : 0.2))
        self.controlSigma = min(8.0, max(1.0, controlSigma.isFinite ? controlSigma : 3.0))
    }

    public mutating func update(_ sample: Double) -> (DriftSeverity, Double) {
        guard sample.isFinite else { return (.critical, 0.0) }
        if !initialized {
            mean = sample
            varianceEma = 1e-6
            sampleCount = 1
            initialized = true
            return (.none, 0.0)
        }
        let residual = sample - mean
        let z = abs(residual) / sqrt(max(varianceEma, 1e-9))
        mean = lambda * sample + (1.0 - lambda) * mean
        varianceEma = max(1e-9, lambda * residual * residual + (1.0 - lambda) * varianceEma)
        sampleCount += 1
        guard sampleCount >= 5 else { return (.none, z) }
        if z >= controlSigma { return (.critical, z) }
        if z >= controlSigma * 0.75 { return (.warning, z) }
        if z >= controlSigma * 0.50 { return (.watch, z) }
        return (.none, z)
    }
}

public struct WelfordTracker {
    public private(set) var count: UInt64 = 0
    public private(set) var mean: Double = 0.0
    private var m2: Double = 0.0

    public mutating func push(_ value: Double) {
        guard value.isFinite else { return }
        count += 1
        let d = value - mean
        mean += d / Double(count)
        m2 += d * (value - mean)
    }

    public var variance: Double { count < 2 ? 0.0 : m2 / Double(count - 1) }
    public var stddev: Double { sqrt(max(0.0, variance)) }
}

public enum DriftGuardSentinel {
    public static let flagBarkGain: UInt32 = 1 << 0
    public static let flagPetGain: UInt32 = 1 << 1
    public static let flagGallopMs: UInt32 = 1 << 2
    public static let flagSkyRampWidth: UInt32 = 1 << 3
    public static let flagHeadStability: UInt32 = 1 << 4
    public static let flagHudPlacement: UInt32 = 1 << 5
    public static let flagLevelZero: UInt32 = 1 << 6
    public static let flagTailAngle: UInt32 = 1 << 7

    private static func relErr(_ actual: Double, _ expected: Double) -> Double {
        guard actual.isFinite, expected.isFinite else { return 1.0 }
        let denom = abs(expected) > 1e-12 ? abs(expected) : 1.0
        return abs(actual - expected) / denom
    }

    public static func audit(_ s: InvariantSnapshot, relTol: Double = 1e-6) -> InvariantAudit {
        let tol = (relTol.isFinite && relTol >= 0.0) ? relTol : 1e-6
        let checks: [(Double, Double, UInt32)] = [
            (s.abigayBarkGain, 0.5125, flagBarkGain),
            (s.stdAPetGain, 1.040, flagPetGain),
            (s.abigailPetGain, 1.050, flagPetGain),
            (s.stdAGallopMs, 400.0, flagGallopMs),
            (s.stdAAGallopMs, 300.0, flagGallopMs),
            (s.skyRampWidthFt, 19.5, flagSkyRampWidth),
            (s.anninneTailDeg, 45.0, flagTailAngle),
        ]
        var mask: UInt32 = 0
        var maxErr: Double = 0.0
        for (actual, expected, flag) in checks {
            let err = relErr(actual, expected)
            maxErr = max(maxErr, err)
            if err > tol { mask |= flag }
        }
        if abs(s.headYOffset - s.poodleYOffset) > tol { mask |= flagHeadStability }
        if !(s.hudTopPx < s.canvasTopPx) { mask |= flagHudPlacement }
        if s.startLevelId != 0 { mask |= flagLevelZero }

        let count = UInt32(mask.nonzeroBitCount)
        let crit = flagHudPlacement | flagLevelZero | flagHeadStability
        let sev: DriftSeverity = (count >= 2 || (mask & crit) != 0) ? .critical : (count == 1 ? .warning : .none)
        return InvariantAudit(violationMask: mask, violationCount: count, severity: sev, maxRelativeError: maxErr)
    }
}
