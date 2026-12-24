// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — World Warp & Storybook Director AI (Swift)

import Foundation

public enum WorldZone: UInt8 {
    case rastaManorL0 = 0
    case wandasWarpHouse = 1
    case storyBookDecisionZone = 2
    case storyBookCourse = 3
    case porterManor = 4
    case skyRampFoyer = 5
    case dynamicArena = 6
}

public enum PoodleId: UInt8 {
    case abigay = 0
    case anninneAmelia = 1
    case dymond = 2
    case abigail = 3
    case classicA = 4
    case classicAA = 5
}

public enum StorybookTheme: UInt8 {
    case white = 0
    case cream = 1
    case night = 2
}

public final class StorybookDirector {
    public static let skyRampWidthFt: Double = 19.5
    public static let nightStartHour: Int = 16
    public static let nightEndHour: Int = 3

    public private(set) var currentZone: WorldZone = .rastaManorL0
    public private(set) var activePoodle: PoodleId
    public private(set) var savedPreCoursePoodle: PoodleId?
    public private(set) var transitionCount: Int = 0
    private let levelZeroVerified: Bool = true

    public init(initialPoodle: PoodleId = .abigay) {
        self.activePoodle = initialPoodle
    }

    public func verifyLevelZeroStart() -> Bool {
        transitionCount == 0 ? (currentZone == .rastaManorL0) : levelZeroVerified
    }

    public static func validateSkyRampWidth(_ widthFt: Double) -> Bool {
        abs(widthFt - skyRampWidthFt) <= 1e-6
    }

    public func transition(to targetZone: WorldZone) {
        let prev = currentZone
        switch targetZone {
        case .storyBookDecisionZone:
            currentZone = targetZone
        case .storyBookCourse:
            if savedPreCoursePoodle == nil {
                savedPreCoursePoodle = activePoodle
            }
            activePoodle = .dymond
            currentZone = targetZone
        case .wandasWarpHouse where prev == .storyBookCourse || prev == .storyBookDecisionZone:
            if let restored = savedPreCoursePoodle {
                activePoodle = restored
                savedPreCoursePoodle = nil
            }
            currentZone = targetZone
        default:
            currentZone = targetZone
        }
        transitionCount += 1
    }

    public static func isNightWellnessHour(_ hour24: Int) -> Bool {
        let h = ((hour24 % 24) + 24) % 24
        return h >= nightStartHour || h <= nightEndHour
    }

    public static func resolveTheme(preferred: StorybookTheme, hour24: Int, respectWellnessAuto: Bool = true) -> StorybookTheme {
        (respectWellnessAuto && isNightWellnessHour(hour24)) ? .night : preferred
    }
}

public struct WarpEdge {
    public let fromNode: Int
    public let toNode: Int
    public let unlocked: Bool
}

public final class WarpReachabilityGraph {
    private let nodeCount: Int
    private var edges: [WarpEdge] = []

    public init(nodeCount: Int) {
        self.nodeCount = max(0, nodeCount)
    }

    @discardableResult
    public func addEdge(from: Int, to: Int, unlocked: Bool = true) -> Bool {
        guard from >= 0, from < nodeCount, to >= 0, to < nodeCount else { return false }
        edges.append(WarpEdge(fromNode: from, toNode: to, unlocked: unlocked))
        return true
    }

    public func shortestHops(from src: Int, to dst: Int) -> Int {
        guard src >= 0, src < nodeCount, dst >= 0, dst < nodeCount else { return -1 }
        if src == dst { return 0 }
        var dist = Array(repeating: -1, count: nodeCount)
        var queue: [Int] = [src]
        var head = 0
        dist[src] = 0
        while head < queue.count {
            let u = queue[head]
            head += 1
            for e in edges where e.unlocked && e.fromNode == u && dist[e.toNode] < 0 {
                dist[e.toNode] = dist[u] + 1
                if e.toNode == dst { return dist[e.toNode] }
                queue.append(e.toNode)
            }
        }
        return -1
    }
}
