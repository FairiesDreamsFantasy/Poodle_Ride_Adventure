// SPDX-License-Identifier: GPL-3.0-or-later
// SpringDamperPhysics.swift — Swift critically-damped spring & Head-Stability invariant

import Foundation

public struct SpringDamper1D {
    public var position: Double
    public var velocity: Double
    public var target: Double
    public var omegaRadS: Double

    public init(initial: Double = 0.0, omegaRadS: Double = 14.0) {
        self.position = initial
        self.velocity = 0.0
        self.target = initial
        self.omegaRadS = max(1e-6, omegaRadS)
    }

    public mutating func stepCriticalExact(dtSec: Double) {
        let w = max(1e-6, omegaRadS)
        let x0 = position - target
        let v0 = velocity
        let e = exp(-w * dtSec)
        let c2 = v0 + w * x0
        let xt = (x0 + c2 * dtSec) * e
        let vt = (c2 - w * (x0 + c2 * dtSec)) * e
        position = target + xt
        velocity = vt
    }

    public static func standardizedHeadYOffset(poodleRhythmY: Double, riderLeanY: Double) -> Double {
        _ = riderLeanY
        return poodleRhythmY
    }
}
