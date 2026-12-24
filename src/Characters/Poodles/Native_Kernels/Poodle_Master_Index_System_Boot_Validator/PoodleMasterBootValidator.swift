// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public struct PoodleBootProbe {
    public let logicalCpuCount: UInt32
    public let browserRamMb: UInt32
    public let startingLevelId: UInt32
    public let localHour24: UInt32
    public let hudBottomPx: Double
    public let canvasTopPx: Double
    public let biosVirtualizationEnabled: Bool
    public let disambiguationZeroFallback: Bool
}

public struct PoodleBootVerdict {
    public let bootReady: Bool
    public let nightModeWellnessActive: Bool
    public let hudAboveCanvasValid: Bool
    public let startingLevelValid: Bool
    public let allocatedArenaPages64k: UInt32
    public let errorCode: UInt32
}

public enum PoodleMasterBootValidator {
    public static func isNightWellnessHour(_ hour24: UInt32) -> Bool {
        let h = hour24 % 24
        return h >= 16 || h <= 3
    }

    public static func validate(_ p: PoodleBootProbe) -> PoodleBootVerdict {
        let night = isNightWellnessHour(p.localHour24)
        let hudOk = p.hudBottomPx <= p.canvasTopPx + 1e-9
        let lvlOk = p.startingLevelId == 0
        let pages = min(4096, max(256, p.browserRamMb))
        var err: UInt32 = 0
        if p.logicalCpuCount < 1 || !p.biosVirtualizationEnabled { err |= 1 << 0 }
        if !hudOk { err |= 1 << 1 }
        if !lvlOk { err |= 1 << 2 }
        if !p.disambiguationZeroFallback { err |= 1 << 3 }
        return PoodleBootVerdict(bootReady: err == 0, nightModeWellnessActive: night, hudAboveCanvasValid: hudOk, startingLevelValid: lvlOk, allocatedArenaPages64k: pages, errorCode: err)
    }
}
