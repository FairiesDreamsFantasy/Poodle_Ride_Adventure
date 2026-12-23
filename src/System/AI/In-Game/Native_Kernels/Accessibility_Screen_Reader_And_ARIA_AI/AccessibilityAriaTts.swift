// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum AriaPoliteness: UInt8, Comparable {
    case polite = 0
    case assertive = 1
    case emergency = 2

    public static func < (lhs: AriaPoliteness, rhs: AriaPoliteness) -> Bool {
        lhs.rawValue < rhs.rawValue
    }
}

public enum CompassSector: Int {
    case n = 0, ne = 1, e = 2, se = 3, s = 4, sw = 5, w = 6, nw = 7
}

public struct AriaUtterance {
    public var semanticHash: UInt64
    public var categoryId: UInt32
    public var politeness: AriaPoliteness
    public var queuedAtMs: Double
    public var estimatedDurationMs: Double
    public var charCount: UInt16
}

public struct ContrastAudit {
    public var ratio: Double
    public var passesAaNormal: Bool
    public var passesAaLarge: Bool
    public var passesAaaNormal: Bool
}

public struct AriaScheduler {
    public static let maxQueue: Int = 32
    public static let ipadosMinStaggerMs: Double = 180.0
    public static let minTouchTargetPx: Double = 44.0

    private var queue: [AriaUtterance] = []
    private var recentSpoken: [UInt64: Double] = [:]
    private let cooldownMs: Double
    private let minStaggerMs: Double
    private var nextAllowedMs: Double = 0.0
    public private(set) var suppressedDuplicates: UInt32 = 0

    public init(dedupCooldownMs: Double = 1800.0, minStaggerMs: Double = ipadosMinStaggerMs) {
        self.cooldownMs = (dedupCooldownMs.isFinite && dedupCooldownMs >= 0.0) ? dedupCooldownMs : 1800.0
        self.minStaggerMs = (minStaggerMs.isFinite && minStaggerMs >= Self.ipadosMinStaggerMs) ? minStaggerMs : Self.ipadosMinStaggerMs
    }

    private func isDuplicate(_ hash: UInt64, nowMs: Double) -> Bool {
        if let prev = recentSpoken[hash], (nowMs - prev) < cooldownMs { return true }
        return queue.contains { $0.semanticHash == hash }
    }

    @discardableResult
    public mutating func enqueue(
        semanticHash: UInt64,
        categoryId: UInt32,
        politeness: AriaPoliteness,
        nowMs: Double,
        estDurationMs: Double,
        charCount: UInt16
    ) -> Bool {
        guard nowMs.isFinite else { return false }
        if politeness != .emergency && isDuplicate(semanticHash, nowMs: nowMs) {
            suppressedDuplicates += 1
            return false
        }
        if politeness == .emergency { queue.removeAll() }
        if queue.count >= Self.maxQueue {
            var dropIdx = 0
            for i in 1..<queue.count where queue[i].politeness < queue[dropIdx].politeness {
                dropIdx = i
            }
            if queue[dropIdx].politeness > politeness { return false }
            queue.remove(at: dropIdx)
        }
        let safeEst = (estDurationMs.isFinite && estDurationMs > 50.0) ? estDurationMs : 450.0
        let item = AriaUtterance(
            semanticHash: semanticHash,
            categoryId: categoryId,
            politeness: politeness,
            queuedAtMs: nowMs,
            estimatedDurationMs: safeEst,
            charCount: charCount
        )
        var pos = queue.count
        while pos > 0 && queue[pos - 1].politeness < politeness { pos -= 1 }
        queue.insert(item, at: pos)
        return true
    }

    public mutating func pollNext(nowMs: Double) -> AriaUtterance? {
        guard !queue.isEmpty, nowMs.isFinite else { return nil }
        if queue[0].politeness != .emergency && nowMs < nextAllowedMs { return nil }
        let next = queue.removeFirst()
        recentSpoken[next.semanticHash] = nowMs
        nextAllowedMs = nowMs + minStaggerMs
        return next
    }

    public mutating func cancelAll() { queue.removeAll() }

    public static func fnv1a64(_ bytes: [UInt8]) -> UInt64 {
        var h: UInt64 = 14695981039346656037
        for b in bytes {
            h ^= UInt64(b)
            h &*= 1099511628211
        }
        return h
    }

    public static func estimateSpeechMs(chars: UInt32, commas: UInt32, stops: UInt32, rate: Double = 1.0) -> Double {
        let r = (rate.isFinite && rate >= 0.4 && rate <= 3.0) ? rate : 1.0
        let total = (Double(chars) * 62.0) / r + (Double(commas) * 160.0 + Double(stops) * 320.0) / sqrt(r)
        return max(ipadosMinStaggerMs, total)
    }

    private static func srgbLinear(_ c: UInt8) -> Double {
        let s = Double(c) / 255.0
        return s <= 0.03928 ? s / 12.92 : pow((s + 0.055) / 1.055, 2.4)
    }

    public static func auditContrast(bg: (UInt8, UInt8, UInt8), fg: (UInt8, UInt8, UInt8)) -> ContrastAudit {
        let l1 = 0.2126 * srgbLinear(bg.0) + 0.7152 * srgbLinear(bg.1) + 0.0722 * srgbLinear(bg.2)
        let l2 = 0.2126 * srgbLinear(fg.0) + 0.7152 * srgbLinear(fg.1) + 0.0722 * srgbLinear(fg.2)
        let ratio = (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)
        return ContrastAudit(ratio: ratio, passesAaNormal: ratio >= 4.5, passesAaLarge: ratio >= 3.0, passesAaaNormal: ratio >= 7.0)
    }

    public static func touchTargetAccessible(widthPx: Double, heightPx: Double) -> Bool {
        widthPx.isFinite && heightPx.isFinite && widthPx >= minTouchTargetPx && heightPx >= minTouchTargetPx
    }
}

public struct CompassHysteresis {
    public private(set) var current: CompassSector = .n
    private let hysteresisDeg: Double
    private var initialized: Bool = false

    public init(hysteresisDeg: Double = 4.0) {
        self.hysteresisDeg = min(15.0, max(0.0, hysteresisDeg.isFinite ? hysteresisDeg : 4.0))
    }

    public mutating func update(headingDeg: Double) -> CompassSector? {
        guard headingDeg.isFinite else { return nil }
        var deg = headingDeg.truncatingRemainder(dividingBy: 360.0)
        if deg < 0.0 { deg += 360.0 }
        let idx = Int(floor((deg + 22.5) / 45.0)) & 7
        guard let raw = CompassSector(rawValue: idx) else { return nil }
        if !initialized {
            current = raw
            initialized = true
            return current
        }
        let center = Double(current.rawValue) * 45.0
        var delta = (deg - center + 540.0).truncatingRemainder(dividingBy: 360.0) - 180.0
        if delta < -180.0 { delta += 360.0 }
        if abs(delta) <= 22.5 + hysteresisDeg { return nil }
        if raw != current {
            current = raw
            return current
        }
        return nil
    }
}
