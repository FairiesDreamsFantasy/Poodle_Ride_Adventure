// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public struct BabylonianChaoticSample {
    public let dx: Double
    public let dy: Double
    public let noisePetting: Double
    public let chaoticBarkHz: Double
    public let quarantined: Bool
}

public final class BabylonianPoodleSandboxSolver {
    public static let usesStep16 = false
    public static let usesGallop123 = false
    public static let usesElegantBark = false
    public static let usesCraftedJump = false
    public static let warmAndDryNose = false

    private var rng: UInt32

    public init(seed: UInt32 = 0x517CC1B7) {
        self.rng = seed == 0 ? 0x517CC1B7 : seed
    }

    private func nextU32() -> UInt32 {
        var x = rng == 0 ? 0x9E3779B9 : rng
        x ^= x &<< 13
        x ^= x &>> 17
        x ^= x &<< 5
        rng = x
        return x
    }

    private static func bipolar(_ raw: UInt32) -> Double {
        (Double(raw & 0x00FF_FFFF) / Double(0x00FF_FFFF)) * 2.0 - 1.0
    }

    public func stepChaotic() -> BabylonianChaoticSample {
        let r1 = nextU32(), r2 = nextU32(), r3 = nextU32()
        return BabylonianChaoticSample(
            dx: 2.4 * Self.bipolar(r1),
            dy: 3.1 * Self.bipolar(r2),
            noisePetting: 0.38 * Self.bipolar(r3),
            chaoticBarkHz: 380.0 + 190.0 * (0.5 * (Self.bipolar(r1 ^ r3) + 1.0)),
            quarantined: !Self.usesStep16 && !Self.usesGallop123 && !Self.usesElegantBark && !Self.usesCraftedJump && !Self.warmAndDryNose
        )
    }
}
