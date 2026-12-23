// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — UI Ads Policy & Interstitial Cadence AI (Swift)

import Foundation

public enum AdSessionState: UInt8 {
    case idle = 0
    case lockedPlay = 1
    case skippable = 2
    case completed = 3
}

public enum AdTriggerKind: UInt8 {
    case none = 0
    case initialRide = 1
    case level8Step = 2
    case reviveZone13 = 3
}

public struct Rgb8 {
    public let r: UInt8
    public let g: UInt8
    public let b: UInt8
}

public final class AdsCadenceController {
    public static let levelInterval: Int = 8
    public static let skipUnlockSec: Double = 30.0
    public static let autoContinueSec: Double = 120.0
    public static let reviveZoneId: Int = 13
    public static let wcagAaRatio: Double = 4.5

    public private(set) var state: AdSessionState = .idle
    public private(set) var trigger: AdTriggerKind = .none
    public private(set) var elapsedSec: Double = 0.0
    public private(set) var skipUnlocked: Bool = false
    public private(set) var gameplayAudioMuted: Bool = false
    public private(set) var completedCount: Int = 0
    public private(set) var skippedCount: Int = 0
    public private(set) var reviveZ13Uses: Int = 0

    public static func shouldTriggerLevelBreak(fromLevel: Int, toLevel: Int) -> Bool {
        fromLevel > 0 && toLevel == fromLevel + 1 && (fromLevel % levelInterval) == 0
    }

    public func canReviveZone13(zoneId: Int, maxRevives: Int = 1) -> Bool {
        zoneId == Self.reviveZoneId && reviveZ13Uses < max(1, maxRevives)
    }

    @discardableResult
    public func begin(_ trigger: AdTriggerKind) -> Bool {
        guard trigger != .none else { return false }
        self.state = .lockedPlay
        self.trigger = trigger
        self.elapsedSec = 0.0
        self.skipUnlocked = false
        self.gameplayAudioMuted = true
        if trigger == .reviveZone13 { reviveZ13Uses += 1 }
        return true
    }

    @discardableResult
    public func tick(dtSec: Double) -> Bool {
        guard dtSec >= 0.0, state == .lockedPlay || state == .skippable else { return false }
        elapsedSec += dtSec
        if elapsedSec >= Self.skipUnlockSec {
            skipUnlocked = true
            state = .skippable
        }
        if elapsedSec >= Self.autoContinueSec {
            state = .completed
            gameplayAudioMuted = false
            completedCount += 1
            return true
        }
        return false
    }

    @discardableResult
    public func requestSkip() -> Bool {
        guard state == .skippable, skipUnlocked else { return false }
        state = .completed
        gameplayAudioMuted = false
        skippedCount += 1
        completedCount += 1
        return true
    }

    private static func linearize(_ ch: UInt8) -> Double {
        let c = Double(ch) / 255.0
        return c <= 0.03928 ? (c / 12.92) : pow((c + 0.055) / 1.055, 2.4)
    }

    public static func relativeLuminance(_ c: Rgb8) -> Double {
        0.2126 * linearize(c.r) + 0.7152 * linearize(c.g) + 0.0722 * linearize(c.b)
    }

    public static func contrastRatio(_ a: Rgb8, _ b: Rgb8) -> Double {
        let la = relativeLuminance(a)
        let lb = relativeLuminance(b)
        return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)
    }

    public static func chooseAccessibleInk(background bg: Rgb8) -> (Rgb8, Double) {
        let white = Rgb8(r: 255, g: 255, b: 255)
        let dark = Rgb8(r: 16, g: 18, b: 22)
        let rw = contrastRatio(bg, white)
        let rd = contrastRatio(bg, dark)
        return rw >= rd ? (white, rw) : (dark, rd)
    }
}
