// SPDX-License-Identifier: GPL-3.0-or-later
// ScientificBootVerifier.swift — Swift iPadOS Jetsam RAM guard & Zero-Fallback auditor

import Foundation

public struct DisambiguationRecord {
    public let characterId: UInt32
    public let barkRoute: UInt32
    public let gallopPeriodMs: UInt32
    public let pettingGain: Double
    public let usesCraftedJump: Bool
    public let headStabilityLocked: Bool
}

public enum ScientificBootVerifier {
    public static func disambiguate(_ id: UInt32) -> DisambiguationRecord? {
        switch id {
        case 1, 2, 3: return DisambiguationRecord(characterId: id, barkRoute: 1, gallopPeriodMs: 400, pettingGain: 1.040, usesCraftedJump: true, headStabilityLocked: true)
        case 4:       return DisambiguationRecord(characterId: 4, barkRoute: 1, gallopPeriodMs: 300, pettingGain: 1.050, usesCraftedJump: true, headStabilityLocked: true)
        case 5:       return DisambiguationRecord(characterId: 5, barkRoute: 2, gallopPeriodMs: 400, pettingGain: 1.040, usesCraftedJump: true, headStabilityLocked: true)
        case 90, 91:  return DisambiguationRecord(characterId: id, barkRoute: 9, gallopPeriodMs: 0, pettingGain: 0.0, usesCraftedJump: false, headStabilityLocked: false)
        default:      return nil
        }
    }

    public static func estimateCanvasRamMB(widthPx: Double, heightPx: Double, dpr: Double, buffers: Int = 2) -> Double {
        guard widthPx > 0, heightPx > 0, dpr > 0, buffers > 0 else { return 0.0 }
        return (widthPx * dpr * heightPx * dpr * 4.0 * Double(buffers)) / (1024.0 * 1024.0)
    }
}
