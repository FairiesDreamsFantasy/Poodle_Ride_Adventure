// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum WarpAreaId: Int, CaseIterable {
    case rastaManorFoyer = 0
    case dishwasherRoom = 1
    case teaRoom = 2
    case lobbyElevator = 3
    case skyRamp = 4
    case porterManorFoyer = 5
    case ruggedPlayField = 6
    case simulatedGarden = 7
    case wandasWarpHouse = 8
    case storyBookDecisionZone = 9
    case storyBookCourse = 10
    case upperTapestryGallery = 11
}

public struct StorybookRideState: Equatable {
    public var currentArea: WarpAreaId
    public var activePoodleId: UInt32
    public var savedReturnPoodleId: UInt32
    public var autoSwitchedToDymond: Bool
}

public struct MilestoneRule {
    public var bit: UInt8
    public var requiredMask: UInt64
    public var rewardCoins: UInt32
}

public struct MilestoneSummary {
    public var completedCount: UInt32
    public var unlockableCount: UInt32
    public var unlockableMask: UInt64
    public var completionRatio: Double
}

public enum QuestMilestoneWarpGraphKernel {
    public static let areaCount: Int = 12
    public static let dymondPoodleId: UInt32 = 2

    public static func officialStartArea() -> WarpAreaId {
        return .rastaManorFoyer
    }

    private static func bit(_ area: WarpAreaId) -> UInt16 {
        return UInt16(1) << UInt16(area.rawValue)
    }

    public static func adjacencyMask(_ area: WarpAreaId) -> UInt16 {
        switch area {
        case .rastaManorFoyer:
            return bit(.dishwasherRoom) | bit(.teaRoom) | bit(.lobbyElevator) | bit(.skyRamp) | bit(.porterManorFoyer)
        case .dishwasherRoom:
            return bit(.rastaManorFoyer)
        case .teaRoom:
            return bit(.rastaManorFoyer) | bit(.simulatedGarden)
        case .lobbyElevator:
            return bit(.rastaManorFoyer) | bit(.upperTapestryGallery)
        case .skyRamp:
            return bit(.rastaManorFoyer) | bit(.wandasWarpHouse)
        case .porterManorFoyer:
            return bit(.rastaManorFoyer) | bit(.ruggedPlayField) | bit(.simulatedGarden)
        case .ruggedPlayField:
            return bit(.porterManorFoyer) | bit(.simulatedGarden)
        case .simulatedGarden:
            return bit(.porterManorFoyer) | bit(.ruggedPlayField) | bit(.teaRoom)
        case .wandasWarpHouse:
            return bit(.skyRamp) | bit(.storyBookDecisionZone)
        case .storyBookDecisionZone:
            return bit(.wandasWarpHouse) | bit(.storyBookCourse)
        case .storyBookCourse:
            return bit(.storyBookDecisionZone) | bit(.wandasWarpHouse)
        case .upperTapestryGallery:
            return bit(.lobbyElevator)
        }
    }

    public static func shortestPath(from start: WarpAreaId, to goal: WarpAreaId, unlockedMask: UInt64) -> [WarpAreaId] {
        let mask = unlockedMask | 1
        let s = start.rawValue
        let g = goal.rawValue
        guard ((mask >> UInt64(s)) & 1) != 0, ((mask >> UInt64(g)) & 1) != 0 else {
            return []
        }
        if start == goal {
            return [start]
        }

        var parent = Array(repeating: -1, count: areaCount)
        var visited = Array(repeating: false, count: areaCount)
        var queue: [Int] = [s]
        var head = 0
        visited[s] = true

        var found = false
        while head < queue.count {
            let u = queue[head]
            head += 1
            if u == g {
                found = true
                break
            }
            guard let uArea = WarpAreaId(rawValue: u) else { continue }
            let adj = adjacencyMask(uArea)
            for v in 0..<areaCount {
                if ((adj >> UInt16(v)) & 1) != 0 && !visited[v] && (((mask >> UInt64(v)) & 1) != 0) {
                    visited[v] = true
                    parent[v] = u
                    queue.append(v)
                }
            }
        }
        guard found else { return [] }

        var path: [WarpAreaId] = []
        var cur = g
        while cur >= 0 {
            if let area = WarpAreaId(rawValue: cur) {
                path.append(area)
            }
            cur = parent[cur]
        }
        path.reverse()
        return path
    }

    public static func applyTransition(_ state: StorybookRideState, target: WarpAreaId) -> StorybookRideState {
        let prev = state.currentArea
        var next = state
        next.currentArea = target

        if target == .storyBookDecisionZone {
            return next
        }
        if prev == .storyBookDecisionZone && target == .storyBookCourse {
            if !next.autoSwitchedToDymond {
                next.savedReturnPoodleId = next.activePoodleId
                next.autoSwitchedToDymond = true
            }
            next.activePoodleId = dymondPoodleId
            return next
        }
        if (prev == .storyBookCourse || prev == .storyBookDecisionZone) && target == .wandasWarpHouse {
            if next.autoSwitchedToDymond {
                next.activePoodleId = next.savedReturnPoodleId
                next.autoSwitchedToDymond = false
            }
        }
        return next
    }

    public static func evaluateMilestones(completedMask: UInt64, rules: [MilestoneRule]) -> MilestoneSummary {
        guard !rules.isEmpty else {
            return MilestoneSummary(completedCount: 0, unlockableCount: 0, unlockableMask: 0, completionRatio: 0.0)
        }
        var completed: UInt32 = 0
        var unlockable: UInt32 = 0
        var unlockMask: UInt64 = 0
        for r in rules where r.bit < 64 {
            let bitMask = UInt64(1) << UInt64(r.bit)
            if (completedMask & bitMask) != 0 {
                completed += 1
            } else if (completedMask & r.requiredMask) == r.requiredMask {
                unlockable += 1
                unlockMask |= bitMask
            }
        }
        return MilestoneSummary(
            completedCount: completed,
            unlockableCount: unlockable,
            unlockableMask: unlockMask,
            completionRatio: Double(completed) / Double(rules.count)
        )
    }
}
