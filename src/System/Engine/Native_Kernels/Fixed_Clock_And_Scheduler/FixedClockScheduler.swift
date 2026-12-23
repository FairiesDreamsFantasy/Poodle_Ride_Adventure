// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Fixed Clock, Token-Guarded Scheduler & xoshiro256** PRNG Kernel (Swift 5.9)

import Foundation

public final class FixedClock {
    public let fixedDtSec: Double
    public private(set) var simTimeSec: Double = 0.0
    public private(set) var alpha: Double = 0.0
    public private(set) var tickCount: UInt64 = 0
    public var paused: Bool = false { didSet { if paused { accum = 0; alpha = 0 } } }
    private var accum: Double = 0.0

    public init(fixedDtSec: Double = 1.0 / 60.0) {
        self.fixedDtSec = (fixedDtSec.isFinite && fixedDtSec >= 0.001 && fixedDtSec <= 0.1) ? fixedDtSec : 1.0 / 60.0
    }

    public func advance(rawDt: Double) -> Int {
        guard !paused, rawDt.isFinite, rawDt > 0.0 else { return 0 }
        accum += min(rawDt, 0.10)
        var steps = 0
        while accum >= fixedDtSec && steps < 6 {
            accum -= fixedDtSec; simTimeSec += fixedDtSec; tickCount += 1; steps += 1
        }
        if accum > fixedDtSec { accum = accum.truncatingRemainder(dividingBy: fixedDtSec) }
        alpha = min(1.0, max(0.0, accum / fixedDtSec))
        return steps
    }
}

public struct Xoshiro256SS {
    private var s: (UInt64, UInt64, UInt64, UInt64)
    private static func rotl(_ x: UInt64, _ k: UInt64) -> UInt64 { (x << k) | (x >> (64 &- k)) }

    public init(seed: UInt64 = 0x517cc1b727220a95) {
        var sm = seed != 0 ? seed : 0x517cc1b727220a95
        func nextSm() -> UInt64 {
            sm &+= 0x9e3779b97f4a7c15
            var z = sm
            z = (z ^ (z >> 30)) &* 0xbf58476d1ce4e5b9
            z = (z ^ (z >> 27)) &* 0x94d049bb133111eb
            return z ^ (z >> 31)
        }
        s = (nextSm(), nextSm(), nextSm(), nextSm())
    }

    public mutating func nextU64() -> UInt64 {
        let res = Self.rotl(s.1 &* 5, 7) &* 9
        let t = s.1 << 17
        s.2 ^= s.0; s.3 ^= s.1; s.1 ^= s.2; s.0 ^= s.3
        s.2 ^= t; s.3 = Self.rotl(s.3, 45)
        return res
    }

    public mutating func nextUnit() -> Double { Double(nextU64() >> 11) * (1.0 / 9007199254740992.0) }
}
