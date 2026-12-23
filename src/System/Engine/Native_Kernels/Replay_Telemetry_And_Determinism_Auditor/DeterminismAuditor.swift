// SPDX-License-Identifier: GPL-3.0-or-later
// DeterminismAuditor.swift — Swift quantized FNV-1a rolling determinism verifier

import Foundation

public final class DeterminismAuditor {
    private static let fnvOffset64: UInt64 = 14695981039346656037
    private static let fnvPrime64: UInt64 = 1099511628211
    public private(set) var rollingHash: UInt64

    public init(seed: UInt64 = 0xC0FFEE) {
        self.rollingHash = Self.mix(Self.fnvOffset64, seed)
    }

    private static func mix(_ hash: UInt64, _ val: UInt64) -> UInt64 {
        var h = hash
        for i in 0..<8 {
            h ^= (val >> (i * 8)) & 0xFF
            h = h &* fnvPrime64
        }
        return h
    }

    public func hashStep(tick: UInt64, areaId: UInt32, poodleId: UInt32, x: Double, y: Double, z: Double, headingDeg: Double) -> UInt64 {
        let q: (Double) -> UInt64 = { $0.isFinite ? UInt64(bitPattern: Int64(($0 * 1000.0).rounded())) : 0 }
        var h = Self.mix(rollingHash, tick)
        h = Self.mix(h, (UInt64(areaId) << 32) | UInt64(poodleId))
        h = Self.mix(h, q(x))
        h = Self.mix(h, q(y))
        h = Self.mix(h, q(z))
        rollingHash = Self.mix(h, q(headingDeg))
        return rollingHash
    }
}
