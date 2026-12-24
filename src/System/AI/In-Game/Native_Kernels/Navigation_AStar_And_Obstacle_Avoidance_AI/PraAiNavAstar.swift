// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Navigation A* & Obstacle Avoidance AI (Swift)

import Foundation

public struct PraNavGridPoint: Equatable {
    public let x: Int
    public let y: Int
    public init(x: Int, y: Int) { self.x = x; self.y = y }
}

public struct PraNavObstacleCircle {
    public let centerX: Double
    public let centerY: Double
    public let radiusFt: Double
}

public struct PraNavPathResult {
    public let found: Bool
    public let expandedNodes: Int
    public let totalCost: Double
    public let path: [PraNavGridPoint]
}

public struct PraNavSteeringState {
    public let headingDeg: Double
    public let sectorIndex: Int
    public let announceSectorChange: Bool
    public let velX: Double
    public let velY: Double
}

public final class PraAiNavAstar {
    public static let cedellaDegPerSec: Double = 180.0
    public static let sectorStepDeg: Double = 45.0
    public static let skyRampWidthFt: Double = 19.5
    private static let sqrt2: Double = 1.4142135623730951

    private let width: Int
    private let height: Int
    private var blocked: [Bool]

    public init(width: Int, height: Int) {
        self.width = max(1, width)
        self.height = max(1, height)
        self.blocked = Array(repeating: false, count: self.width * self.height)
    }

    public func setBlocked(x: Int, y: Int, isBlocked: Bool) {
        guard x >= 0, y >= 0, x < width, y < height else { return }
        blocked[y * width + x] = isBlocked
    }

    public func isWalkable(x: Int, y: Int) -> Bool {
        x >= 0 && y >= 0 && x < width && y < height && !blocked[y * width + x]
    }

    public static func octileHeuristic(_ a: PraNavGridPoint, _ b: PraNavGridPoint) -> Double {
        let dx = Double(abs(b.x - a.x))
        let dy = Double(abs(b.y - a.y))
        return max(dx, dy) + (sqrt2 - 1.0) * min(dx, dy)
    }

    public func hasLineOfSight(_ a: PraNavGridPoint, _ b: PraNavGridPoint) -> Bool {
        var x0 = a.x, y0 = a.y
        let dx = abs(b.x - a.x), dy = abs(b.y - a.y)
        let sx = a.x < b.x ? 1 : -1
        let sy = a.y < b.y ? 1 : -1
        var err = dx - dy
        while true {
            if !isWalkable(x: x0, y: y0) { return false }
            if x0 == b.x && y0 == b.y { return true }
            let e2 = 2 * err
            let stepX = e2 > -dy
            let stepY = e2 < dx
            if stepX && stepY && (!isWalkable(x: x0 + sx, y: y0) || !isWalkable(x: x0, y: y0 + sy)) {
                return false
            }
            if stepX { err -= dy; x0 += sx }
            if stepY { err += dx; y0 += sy }
        }
    }

    public func findPath(start: PraNavGridPoint, goal: PraNavGridPoint) -> PraNavPathResult {
        guard isWalkable(x: start.x, y: start.y), isWalkable(x: goal.x, y: goal.y) else {
            return PraNavPathResult(found: false, expandedNodes: 0, totalCost: 0.0, path: [])
        }
        let total = width * height
        let startIdx = start.y * width + start.x
        let goalIdx = goal.y * width + goal.x

        var gScore = Array(repeating: Double.greatestFiniteMagnitude, count: total)
        var cameFrom = Array(repeating: -1, count: total)
        var closed = Array(repeating: false, count: total)
        var open: [(idx: Int, f: Double)] = [(startIdx, Self.octileHeuristic(start, goal))]
        gScore[startIdx] = 0.0

        let dirs = [(1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)]
        var expanded = 0

        while !open.isEmpty {
            var bestPos = 0
            for i in 1..<open.count where open[i].f < open[bestPos].f { bestPos = i }
            let cur = open.remove(at: bestPos)
            if closed[cur.idx] { continue }
            closed[cur.idx] = true
            expanded += 1

            if cur.idx == goalIdx {
                var path: [PraNavGridPoint] = []
                var node = goalIdx
                while node >= 0 {
                    path.append(PraNavGridPoint(x: node % width, y: node / width))
                    if node == startIdx { break }
                    node = cameFrom[node]
                }
                path.reverse()
                return PraNavPathResult(found: true, expandedNodes: expanded, totalCost: gScore[goalIdx], path: path)
            }

            let cx = cur.idx % width, cy = cur.idx / width
            for (dx, dy) in dirs {
                let nx = cx + dx, ny = cy + dy
                if !isWalkable(x: nx, y: ny) { continue }
                if dx != 0 && dy != 0 && (!isWalkable(x: cx + dx, y: cy) || !isWalkable(x: cx, y: cy + dy)) {
                    continue
                }
                let nIdx = ny * width + nx
                if closed[nIdx] { continue }
                let step = (dx != 0 && dy != 0) ? Self.sqrt2 : 1.0
                let tentative = gScore[cur.idx] + step
                if tentative < gScore[nIdx] {
                    cameFrom[nIdx] = cur.idx
                    gScore[nIdx] = tentative
                    open.append((nIdx, tentative + Self.octileHeuristic(PraNavGridPoint(x: nx, y: ny), goal)))
                }
            }
        }
        return PraNavPathResult(found: false, expandedNodes: expanded, totalCost: 0.0, path: [])
    }

    public static func normalizeDeg(_ deg: Double) -> Double {
        let r = deg.truncatingRemainder(dividingBy: 360.0)
        return r < 0.0 ? r + 360.0 : r
    }

    public static func headingSector(_ deg: Double) -> Int {
        Int(floor((normalizeDeg(deg) + 22.5) / sectorStepDeg)) % 8
    }

    public static func stepCedellaJoystick(
        currentHeadingDeg: Double, rotateDir: Int, forwardInput: Double, speedFtS: Double, dtSec: Double
    ) -> PraNavSteeringState {
        let prev = normalizeDeg(currentHeadingDeg)
        let prevSec = headingSector(prev)
        let dir = rotateDir > 0 ? 1.0 : (rotateDir < 0 ? -1.0 : 0.0)
        let next = normalizeDeg(prev + dir * cedellaDegPerSec * max(0.0, dtSec))
        let nextSec = headingSector(next)
        let rad = next * (.pi / 180.0)
        let fwd = max(-1.0, min(1.0, forwardInput))
        return PraNavSteeringState(
            headingDeg: next, sectorIndex: nextSec, announceSectorChange: nextSec != prevSec,
            velX: sin(rad) * fwd * speedFtS, velY: -cos(rad) * fwd * speedFtS
        )
    }

    public static func stepDiscreteArrow(currentHeadingDeg: Double, turnSteps: Int, stepUnits: Double) -> PraNavSteeringState {
        let prevSec = headingSector(currentHeadingDeg)
        let snapped = normalizeDeg(Double(prevSec + turnSteps) * sectorStepDeg)
        let nextSec = headingSector(snapped)
        let rad = snapped * (.pi / 180.0)
        return PraNavSteeringState(
            headingDeg: snapped, sectorIndex: nextSec, announceSectorChange: nextSec != prevSec,
            velX: sin(rad) * stepUnits, velY: -cos(rad) * stepUnits
        )
    }

    public static func verifyTeaRoomClearance(tables: [PraNavObstacleCircle], doorwayThresholdFt: Double, corridorY: Double = 200.0) -> Bool {
        guard doorwayThresholdFt >= 30.0 && doorwayThresholdFt <= 40.0 else { return false }
        return tables.allSatisfy { abs($0.centerY - corridorY) >= $0.radiusFt + 4.0 }
    }

    public static func pointOnSkyRamp(relXFt: Double, rampWidthFt: Double) -> Bool {
        abs(rampWidthFt - skyRampWidthFt) <= 1e-6 && abs(relXFt) <= 0.5 * rampWidthFt
    }
}
