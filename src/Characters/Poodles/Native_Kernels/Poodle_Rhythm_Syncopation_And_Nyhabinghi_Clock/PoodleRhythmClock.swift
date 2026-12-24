// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodleGaitCadence: Int {
    case stopped = 0, nyhabinghiVSlow, nyhabinghiSlow, gallopA400ms, gallopAA300ms
}

public struct PoodleRhythmTick {
    public let pulseFired: Bool
    public let beatOrdinal: Int
    public let unitIndex16: Int
    public let accentGain: Double
    public let periodMs: Double
}

public final class PoodleRhythmClock {
    public private(set) var phase01: Double = 0
    public private(set) var unitIndex16: Int = 0
    public private(set) var cycleCount: UInt64 = 0
    public var cadence: PoodleGaitCadence
    public let isCraftedPoodle: Bool

    public init(cadence: PoodleGaitCadence, isCraftedPoodle: Bool) {
        self.cadence = cadence
        self.isCraftedPoodle = isCraftedPoodle
    }

    public static func periodMs(_ c: PoodleGaitCadence) -> Double {
        switch c {
        case .nyhabinghiVSlow: return 1180.0
        case .nyhabinghiSlow: return 820.0
        case .gallopA400ms: return 400.0
        case .gallopAA300ms: return 300.0
        case .stopped: return 0.0
        }
    }

    public func advance(dtMs: Double) -> PoodleRhythmTick {
        guard isCraftedPoodle && dtMs > 0 else {
            return PoodleRhythmTick(pulseFired: false, beatOrdinal: 0, unitIndex16: 0, accentGain: 0, periodMs: 0)
        }
        let period = Self.periodMs(cadence)
        guard period > 0 else {
            return PoodleRhythmTick(pulseFired: false, beatOrdinal: 0, unitIndex16: 0, accentGain: 0, periodMs: 0)
        }
        let prevUnit = Int(floor(phase01 * 16.0)) & 15
        var next = phase01 + min(period * 0.45, dtMs) / period
        if next >= 1.0 {
            cycleCount += 1
            next -= floor(next)
        }
        phase01 = next
        let nextUnit = Int(floor(next * 16.0)) & 15
        unitIndex16 = nextUnit
        if nextUnit != prevUnit {
            if cadence == .gallopA400ms || cadence == .gallopAA300ms {
                if nextUnit == 0 { return PoodleRhythmTick(pulseFired: true, beatOrdinal: 1, unitIndex16: nextUnit, accentGain: 1.00, periodMs: period) }
                if nextUnit == 4 { return PoodleRhythmTick(pulseFired: true, beatOrdinal: 2, unitIndex16: nextUnit, accentGain: 0.84, periodMs: period) }
                if nextUnit == 9 { return PoodleRhythmTick(pulseFired: true, beatOrdinal: 3, unitIndex16: nextUnit, accentGain: 0.92, periodMs: period) }
            } else {
                if nextUnit == 0 { return PoodleRhythmTick(pulseFired: true, beatOrdinal: 1, unitIndex16: nextUnit, accentGain: 1.00, periodMs: period) }
                if nextUnit == 3 { return PoodleRhythmTick(pulseFired: true, beatOrdinal: 2, unitIndex16: nextUnit, accentGain: 0.72, periodMs: period) }
                if nextUnit == 8 || nextUnit == 12 { return PoodleRhythmTick(pulseFired: true, beatOrdinal: 3, unitIndex16: nextUnit, accentGain: 0.80, periodMs: period) }
            }
        }
        return PoodleRhythmTick(pulseFired: false, beatOrdinal: 0, unitIndex16: unitIndex16, accentGain: 0, periodMs: period)
    }
}
