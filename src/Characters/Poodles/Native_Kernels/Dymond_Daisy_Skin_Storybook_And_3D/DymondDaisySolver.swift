// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum DymondStorybookZone {
    case wandasWarpHouse
    case decisionZone
    case storybookCourse
}

public final class DymondDaisySolver {
    public static let yellowUndertoneWeight: Double = 0.1000
    public static let pettingGain: Double = 1.040
    public static let warmBarkHz: Double = 590.0
    public static let dymondPoodleId: UInt32 = 3

    public private(set) var currentPoodleId: UInt32
    public private(set) var savedPriorPoodleId: UInt32
    public private(set) var autoSwitched: Bool = false
    public private(set) var zone: DymondStorybookZone = .wandasWarpHouse

    public init(initialPoodleId: UInt32) {
        self.currentPoodleId = initialPoodleId
        self.savedPriorPoodleId = initialPoodleId
    }

    private static func srgbToLinear(_ c: Double) -> Double {
        let x = min(max(c, 0.0), 1.0)
        return x <= 0.04045 ? x / 12.92 : pow((x + 0.055) / 1.055, 2.4)
    }

    private static func linearToSrgb(_ l: Double) -> Double {
        let x = min(max(l, 0.0), 1.0)
        return x <= 0.0031308 ? 12.92 * x : 1.055 * pow(x, 1.0 / 2.4) - 0.055
    }

    public static func blendPeachYellowUndertone(r: Double, g: Double, b: Double) -> (Double, Double, Double) {
        let w = yellowUndertoneWeight
        let yr = srgbToLinear(248.0 / 255.0)
        let yg = srgbToLinear(224.0 / 255.0)
        let yb = srgbToLinear(140.0 / 255.0)
        return (
            linearToSrgb((1.0 - w) * srgbToLinear(r) + w * yr),
            linearToSrgb((1.0 - w) * srgbToLinear(g) + w * yg),
            linearToSrgb((1.0 - w) * srgbToLinear(b) + w * yb)
        )
    }

    public func transition(to target: DymondStorybookZone) {
        switch target {
        case .decisionZone:
            zone = .decisionZone
        case .storybookCourse:
            if !autoSwitched && currentPoodleId != Self.dymondPoodleId {
                savedPriorPoodleId = currentPoodleId
                currentPoodleId = Self.dymondPoodleId
                autoSwitched = true
            }
            zone = .storybookCourse
        case .wandasWarpHouse:
            if autoSwitched {
                currentPoodleId = savedPriorPoodleId
                autoSwitched = false
            }
            zone = .wandasWarpHouse
        }
    }
}
