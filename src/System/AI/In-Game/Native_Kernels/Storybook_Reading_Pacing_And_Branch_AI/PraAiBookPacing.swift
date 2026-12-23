// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Storybook Reading Pacing & Branch AI (Swift)

import Foundation

public enum PraBookTheme: UInt8 {
    case white = 0
    case cream = 1
    case night = 2
}

public struct PraBookThemeSpec {
    public let theme: PraBookTheme
    public let bgRgb: UInt32
    public let fgRgb: UInt32
    public let contrastRatio: Double
    public let blueLightReductionPct: Double
    public let autoNightEnforced: Bool
    public let wcagAaaPass: Bool
}

public struct PraBookStoryBranch {
    public let branchId: UInt32
    public let fromPage: UInt32
    public let toPage: UInt32
    public let requiredFlags: UInt64
    public let forbiddenFlags: UInt64
    public let grantFlags: UInt64
}

public struct PraBookStoryProgress {
    public var currentPage: UInt32
    public var wordsRead: UInt32
    public var storyFlags: UInt64
    public var bookmarkHash: UInt64
}

public struct PraBookPacingReport {
    public let estimatedReadSec: Double
    public let ttsCursorRatio: Double
    public let pageTurnReady: Bool
    public let recommendedLineHeight: Double
}

public enum PraAiBookPacing {
    public static let nightStartHour = 16
    public static let nightEndHour = 3

    private static func linearizeChannel(_ c: UInt8) -> Double {
        let s = Double(c) / 255.0
        return s <= 0.03928 ? s / 12.92 : pow((s + 0.055) / 1.055, 2.4)
    }

    private static func fnvMix(_ h: UInt64, _ v: UInt64) -> UInt64 {
        (h ^ v) &* 1099511628211
    }

    public static func isNightWellnessHour(_ localHour24: Int) -> Bool {
        let h = ((localHour24 % 24) + 24) % 24
        return h >= nightStartHour || h < nightEndHour
    }

    public static func relativeLuminance(_ rgb: UInt32) -> Double {
        let r = UInt8((rgb >> 16) & 0xFF)
        let g = UInt8((rgb >> 8) & 0xFF)
        let b = UInt8(rgb & 0xFF)
        return 0.2126 * linearizeChannel(r) + 0.7152 * linearizeChannel(g) + 0.0722 * linearizeChannel(b)
    }

    public static func contrastRatio(fgRgb: UInt32, bgRgb: UInt32) -> Double {
        let l1 = relativeLuminance(fgRgb)
        let l2 = relativeLuminance(bgRgb)
        return (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)
    }

    public static func resolveTheme(userPref: PraBookTheme, localHour24: Int) -> PraBookThemeSpec {
        let night = isNightWellnessHour(localHour24)
        let active: PraBookTheme = night ? .night : userPref
        let bg: UInt32, fg: UInt32, blueRed: Double
        switch active {
        case .white: bg = 0xFFFFFF; fg = 0x1A1A1A; blueRed = 0.0
        case .cream: bg = 0xFDF6E3; fg = 0x2B2118; blueRed = 24.0
        case .night: bg = 0x121016; fg = 0xF3E6C8; blueRed = 78.0
        }
        let cr = contrastRatio(fgRgb: fg, bgRgb: bg)
        return PraBookThemeSpec(
            theme: active, bgRgb: bg, fgRgb: fg, contrastRatio: cr,
            blueLightReductionPct: blueRed, autoNightEnforced: night, wcagAaaPass: cr >= 7.0
        )
    }

    public static func estimatePacing(
        wordCount: UInt32, sentenceCount: UInt32, wpm: Double, elapsedSec: Double, fontScale: Double
    ) -> PraBookPacingReport {
        let safeWpm = max(60.0, min(400.0, wpm))
        let safeElapsed = max(0.0, elapsedSec)
        let safeScale = max(0.75, min(2.5, fontScale))
        var baseSec = (Double(wordCount) / safeWpm) * 60.0 + Double(sentenceCount) * 0.35
        if baseSec < 1.0 && wordCount > 0 { baseSec = 1.0 }
        let ratio = baseSec <= 1e-6 ? 1.0 : min(1.0, safeElapsed / baseSec)
        let lh = max(1.50, 1.55 + 0.12 * (safeScale - 1.0))
        return PraBookPacingReport(estimatedReadSec: baseSec, ttsCursorRatio: ratio, pageTurnReady: ratio >= 0.85, recommendedLineHeight: lh)
    }

    public static func isBranchUnlocked(_ branch: PraBookStoryBranch, currentPage: UInt32, storyFlags: UInt64) -> Bool {
        branch.fromPage == currentPage
            && (storyFlags & branch.requiredFlags) == branch.requiredFlags
            && (storyFlags & branch.forbiddenFlags) == 0
    }

    public static func applyBranch(progress: inout PraBookStoryProgress, branch: PraBookStoryBranch) -> Bool {
        guard isBranchUnlocked(branch, currentPage: progress.currentPage, storyFlags: progress.storyFlags) else {
            return false
        }
        progress.currentPage = branch.toPage
        progress.storyFlags |= branch.grantFlags
        progress.bookmarkHash = computeBookmarkHash(currentPage: progress.currentPage, wordsRead: progress.wordsRead, storyFlags: progress.storyFlags)
        return true
    }

    public static func detectCycle(branches: [PraBookStoryBranch], startPage: UInt32) -> Bool {
        var adj: [UInt32: [UInt32]] = [:]
        for b in branches { adj[b.fromPage, default: []].append(b.toPage) }
        var state: [UInt32: Int] = [:]
        func dfs(_ u: UInt32) -> Bool {
            state[u] = 1
            for v in adj[u, default: []] {
                let st = state[v, default: 0]
                if st == 1 { return true }
                if st == 0 && dfs(v) { return true }
            }
            state[u] = 2
            return false
        }
        return dfs(startPage)
    }

    public static func computeBookmarkHash(currentPage: UInt32, wordsRead: UInt32, storyFlags: UInt64) -> UInt64 {
        var h: UInt64 = 14695981039346656037
        h = fnvMix(h, UInt64(currentPage))
        h = fnvMix(h, UInt64(wordsRead))
        h = fnvMix(h, storyFlags)
        h = fnvMix(h, 0x505241424F4F4B)
        return h
    }

    public static func verifyBookmark(_ progress: PraBookStoryProgress) -> Bool {
        progress.bookmarkHash == computeBookmarkHash(currentPage: progress.currentPage, wordsRead: progress.wordsRead, storyFlags: progress.storyFlags)
    }
}
