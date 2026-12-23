// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Hardware Virtualization & Frame Pacing AI (Swift)

import Foundation

public enum PraHwMemoryTier: Int, Comparable {
    case nominal = 0
    case elevated = 1
    case high = 2
    case critical = 3

    public static func < (lhs: PraHwMemoryTier, rhs: PraHwMemoryTier) -> Bool {
        lhs.rawValue < rhs.rawValue
    }
}

public enum PraHwTaskClass: Int, Comparable {
    case criticalRender = 0
    case audioDsp = 1
    case gameplayAi = 2
    case prefetchChunk = 3
    case telemetryGc = 4

    public static func < (lhs: PraHwTaskClass, rhs: PraHwTaskClass) -> Bool {
        lhs.rawValue < rhs.rawValue
    }
}

public struct PraHwVirtualizationSnapshot {
    public let biosVirtEnabled: Bool
    public let logicalCpus: UInt32
    public let ramUsedMb: Double
    public let ramBudgetMb: Double
    public let ramUtilization: Double
    public let memTier: PraHwMemoryTier
    public let remainingFrameMs: Double
    public let deferNonEssential: Bool
    public let triggerLruTrim: Bool
}

public struct PraHwSliceAdmission {
    public let admitted: Bool
    public let allocatedSliceMs: Double
    public let remainingAfterMs: Double
}

public final class PraAiHwVirtualization {
    public static let defaultFrameBudgetMs = 16.6666667
    public static let jetsamSoftRatio = 0.72
    public static let jetsamHardRatio = 0.88

    private var sampleCount: UInt64 = 0
    private var meanMs: Double = 0.0
    private var m2: Double = 0.0
    private var minMs: Double = 1e9
    private var maxMs: Double = 0.0
    private var stutterSpikes: UInt32 = 0
    private let targetFrameMs: Double

    public init(targetFrameMs: Double = 16.6666667) {
        self.targetFrameMs = targetFrameMs > 1.0 ? targetFrameMs : Self.defaultFrameBudgetMs
    }

    public func recordFrame(_ frameMs: Double) {
        guard frameMs > 0.0 else { return }
        sampleCount += 1
        let delta = frameMs - meanMs
        meanMs += delta / Double(sampleCount)
        let delta2 = frameMs - meanMs
        m2 += delta * delta2
        minMs = min(minMs, frameMs)
        maxMs = max(maxMs, frameMs)
        if frameMs > 1.5 * targetFrameMs { stutterSpikes += 1 }
    }

    public var varianceMs2: Double { sampleCount < 2 ? 0.0 : m2 / Double(sampleCount - 1) }
    public var stddevMs: Double { varianceMs2 > 0.0 ? sqrt(varianceMs2) : 0.0 }

    public func stabilityScore() -> Double {
        guard sampleCount > 0 else { return 1.0 }
        let jitterPenalty = stddevMs / targetFrameMs
        let spikeRatio = Double(stutterSpikes) / Double(sampleCount)
        return max(0.0, min(1.0, 1.0 - 0.65 * jitterPenalty - 1.50 * spikeRatio))
    }

    public static func classifyRamTier(usedMb: Double, budgetMb: Double) -> PraHwMemoryTier {
        guard budgetMb > 1.0 else { return .critical }
        let ratio = max(0.0, usedMb) / budgetMb
        if ratio >= jetsamHardRatio { return .critical }
        if ratio >= jetsamSoftRatio { return .high }
        if ratio >= 0.55 { return .elevated }
        return .nominal
    }

    public static func evaluateVirtualization(
        biosVirtEnabled: Bool, logicalCpus: UInt32, ramUsedMb: Double, ramBudgetMb: Double,
        elapsedFrameMs: Double, targetFrameMs: Double = 16.6666667
    ) -> PraHwVirtualizationSnapshot {
        let safeBudget = ramBudgetMb > 1.0 ? ramBudgetMb : 256.0
        let safeUsed = max(0.0, ramUsedMb)
        let safeTarget = targetFrameMs > 1.0 ? targetFrameMs : defaultFrameBudgetMs
        let safeElapsed = max(0.0, elapsedFrameMs)
        let tier = classifyRamTier(usedMb: safeUsed, budgetMb: safeBudget)
        let remaining = max(0.0, safeTarget - safeElapsed)
        return PraHwVirtualizationSnapshot(
            biosVirtEnabled: biosVirtEnabled,
            logicalCpus: max(1, logicalCpus),
            ramUsedMb: safeUsed,
            ramBudgetMb: safeBudget,
            ramUtilization: safeUsed / safeBudget,
            memTier: tier,
            remainingFrameMs: remaining,
            deferNonEssential: tier >= .high || remaining < 2.5,
            triggerLruTrim: tier >= .high
        )
    }

    public static func admitTaskSlice(snap: PraHwVirtualizationSnapshot, taskClass: PraHwTaskClass, estimatedCostMs: Double) -> PraHwSliceAdmission {
        guard estimatedCostMs >= 0.0 else {
            return PraHwSliceAdmission(admitted: false, allocatedSliceMs: 0.0, remainingAfterMs: snap.remainingFrameMs)
        }
        if taskClass == .criticalRender || taskClass == .audioDsp {
            return PraHwSliceAdmission(admitted: true, allocatedSliceMs: estimatedCostMs, remainingAfterMs: max(0.0, snap.remainingFrameMs - estimatedCostMs))
        }
        if snap.memTier == .critical && taskClass >= .prefetchChunk {
            return PraHwSliceAdmission(admitted: false, allocatedSliceMs: 0.0, remainingAfterMs: snap.remainingFrameMs)
        }
        if taskClass == .gameplayAi {
            if estimatedCostMs <= snap.remainingFrameMs || snap.remainingFrameMs >= 1.0 {
                let sl = min(estimatedCostMs, snap.remainingFrameMs)
                return PraHwSliceAdmission(admitted: true, allocatedSliceMs: sl, remainingAfterMs: snap.remainingFrameMs - sl)
            }
            return PraHwSliceAdmission(admitted: false, allocatedSliceMs: 0.0, remainingAfterMs: snap.remainingFrameMs)
        }
        let margin = snap.logicalCpus <= 1 ? 2.5 : 1.5
        if !snap.deferNonEssential && (estimatedCostMs + margin) <= snap.remainingFrameMs {
            return PraHwSliceAdmission(admitted: true, allocatedSliceMs: estimatedCostMs, remainingAfterMs: snap.remainingFrameMs - estimatedCostMs)
        }
        return PraHwSliceAdmission(admitted: false, allocatedSliceMs: 0.0, remainingAfterMs: snap.remainingFrameMs)
    }

    public static func recommendedGcCooldownMs(tier: PraHwMemoryTier, stddevMs: Double) -> Double {
        let sd = max(0.0, stddevMs)
        var base: Double
        switch tier {
        case .nominal: base = 8000.0
        case .elevated: base = 4000.0
        case .high: base = 1500.0
        case .critical: return 350.0
        }
        if sd > 3.0 {
            base *= 1.0 + 0.15 * min(sd - 3.0, 10.0)
        }
        return base
    }
}
