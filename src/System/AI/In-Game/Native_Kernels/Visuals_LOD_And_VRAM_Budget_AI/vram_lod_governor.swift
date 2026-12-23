// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Visuals LOD & VRAM Budget AI (Swift)

import Foundation

public enum LodTier: Int {
    case ultra = 0, high = 1, medium = 2, eco = 3
}

public struct CanvasClampResult {
    public let backingW: Int
    public let backingH: Int
    public let effectiveDpr: Double
    public let rgba8Bytes: UInt64
}

public final class VramLodGovernor {
    public static let iPadMaxW: Int = 1200
    public static let iPadMaxH: Int = 800
    public static let iPadMaxDpr: Double = 1.0
    public static let defaultTargetMs: Double = 16.6666667
    public static let defaultCapBytes: UInt64 = 48 * 1024 * 1024

    public private(set) var tier: LodTier = .high
    public private(set) var qualityScale: Double = 1.0
    public private(set) var usedBytes: UInt64 = 0
    public let capBytes: UInt64

    private let targetMs: Double
    private var integralErr: Double = 0.0
    private var prevErr: Double = 0.0
    private var downStreak: Int = 0
    private var upStreak: Int = 0

    public init(capBytes: UInt64 = defaultCapBytes, targetFrameMs: Double = defaultTargetMs) {
        self.capBytes = capBytes > 0 ? capBytes : Self.defaultCapBytes
        self.targetMs = targetFrameMs > 4.0 ? targetFrameMs : Self.defaultTargetMs
    }

    private static func clamp(_ v: Double, _ lo: Double, _ hi: Double) -> Double {
        min(hi, max(lo, v))
    }

    public static func estimateSurfaceBytes(width w: Int, height h: Int, withMipmaps: Bool = false) -> UInt64 {
        let base = UInt64(max(0, w)) * UInt64(max(0, h)) * 4
        return withMipmaps ? ((base * 4) / 3) : base
    }

    public static func clampCanvas(cssW: Int, cssH: Int, deviceDpr: Double, isIPadOSSafari: Bool) -> CanvasClampResult {
        let dpr = deviceDpr > 0.5 ? deviceDpr : 1.0
        let effDpr = min(dpr, isIPadOSSafari ? iPadMaxDpr : 2.0)
        var rawW = Double(cssW > 0 ? cssW : 320) * effDpr
        var rawH = Double(cssH > 0 ? cssH : 240) * effDpr
        let capW = isIPadOSSafari ? Double(iPadMaxW) : 2560.0
        let capH = isIPadOSSafari ? Double(iPadMaxH) : 1440.0

        if rawW > capW || rawH > capH {
            let s = min(capW / rawW, capH / rawH)
            rawW *= s
            rawH *= s
        }
        let bw = Int(clamp(round(rawW), 160.0, capW))
        let bh = Int(clamp(round(rawH), 120.0, capH))
        return CanvasClampResult(backingW: bw, backingH: bh, effectiveDpr: effDpr, rgba8Bytes: estimateSurfaceBytes(width: bw, height: bh))
    }

    @discardableResult
    public func allocateSurface(_ bytes: UInt64) -> Bool {
        guard usedBytes + bytes <= capBytes else { return false }
        usedBytes += bytes
        return true
    }

    public func releaseSurface(_ bytes: UInt64) {
        usedBytes = usedBytes >= bytes ? (usedBytes - bytes) : 0
    }

    @discardableResult
    public func stepFrame(frameMs: Double) -> Double {
        let clamped = Self.clamp(frameMs, 2.0, 200.0)
        let err = (targetMs - clamped) / targetMs
        integralErr = Self.clamp(integralErr + err, -8.0, 8.0)
        let deriv = err - prevErr
        prevErr = err
        qualityScale = Self.clamp(qualityScale + 0.035 * err + 0.008 * integralErr + 0.015 * deriv, 0.50, 1.00)

        let pressure = Double(usedBytes) / Double(capBytes)
        if clamped > targetMs * 1.18 || pressure > 0.85 {
            downStreak += 1
            upStreak = 0
            if downStreak >= 12, let next = LodTier(rawValue: tier.rawValue + 1) {
                tier = next
                downStreak = 0
            }
        } else if clamped < targetMs * 0.84 && pressure < 0.65 {
            upStreak += 1
            downStreak = 0
            if upStreak >= 45, let prev = LodTier(rawValue: tier.rawValue - 1) {
                tier = prev
                upStreak = 0
            }
        } else {
            downStreak = 0
            upStreak = 0
        }
        return qualityScale
    }
}
