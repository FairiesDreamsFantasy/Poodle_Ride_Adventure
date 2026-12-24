// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum ArenaTopologyMode: UInt8 {
    case path = 0, exploratory = 1, dualHybrid = 2
    case tunnelPath = 3, bridgeConnector = 4, terracedSanctuary = 5
}

public struct ArenaRect2D { public var x, y, w, h: Double }
public struct ArenaPoint2D { public var x, y: Double }

public struct ArenaBspPlan {
    public var rooms: [ArenaRect2D]
    public var totalRoomAreaFt2: Double
    public var coverageRatio: Double
}

public struct ArenaTopologyAudit {
    public var valid: Bool
    public var pathWidthOk: Bool
    public var bridgeSpanOk: Bool
    public var archClearanceOk: Bool
    public var bridgeLengthFt: Double
}

public enum ArenaBspVoronoiKernel {
    public static let maxRooms: Int = 32
    public static let maxSeeds: Int = 24
    public static let minPathWidthFt: Double = 12.0
    public static let minArchClearanceFt: Double = 14.0
    private static let blockedCountries: [String] = [
        "iran", "russia", "russian federation", "north korea", "dprk", "saudi arabia"
    ]

    public static func xorshift64(_ state: inout UInt64) -> UInt64 {
        var x = state != 0 ? state : 0x2545F4914F6CDD1D
        x ^= x >> 12
        x ^= x << 25
        x ^= x >> 27
        state = x
        return x &* 2685821657736338717
    }

    private static func randUnit(_ rng: inout UInt64) -> Double {
        Double(xorshift64(&rng) >> 11) / 9007199254740992.0
    }

    private static func splitRecursive(_ rect: ArenaRect2D, minRoom: Double, depth: Int, rng: inout UInt64, rooms: inout [ArenaRect2D]) {
        guard rooms.count < maxRooms else { return }
        let canX = rect.w >= minRoom * 2.2
        let canY = rect.h >= minRoom * 2.2
        if depth <= 0 || (!canX && !canY) || rooms.count + 1 >= maxRooms {
            let pad = minRoom * 0.08
            let rw = rect.w - pad * 2.0
            let rh = rect.h - pad * 2.0
            if rw > 2.0 && rh > 2.0 {
                rooms.append(ArenaRect2D(x: rect.x + pad, y: rect.y + pad, w: rw, h: rh))
            }
            return
        }
        let splitV: Bool
        if canX && canY {
            splitV = rect.w > rect.h * 1.15 ? true : (rect.h > rect.w * 1.15 ? false : randUnit(&rng) < 0.5)
        } else {
            splitV = canX
        }
        let frac = 0.35 + randUnit(&rng) * 0.30
        if splitV {
            let cut = max(minRoom, min(rect.w - minRoom, rect.w * frac))
            splitRecursive(ArenaRect2D(x: rect.x, y: rect.y, w: cut, h: rect.h), minRoom: minRoom, depth: depth - 1, rng: &rng, rooms: &rooms)
            splitRecursive(ArenaRect2D(x: rect.x + cut, y: rect.y, w: rect.w - cut, h: rect.h), minRoom: minRoom, depth: depth - 1, rng: &rng, rooms: &rooms)
        } else {
            let cut = max(minRoom, min(rect.h - minRoom, rect.h * frac))
            splitRecursive(ArenaRect2D(x: rect.x, y: rect.y, w: rect.w, h: cut), minRoom: minRoom, depth: depth - 1, rng: &rng, rooms: &rooms)
            splitRecursive(ArenaRect2D(x: rect.x, y: rect.y + cut, w: rect.w, h: rect.h - cut), minRoom: minRoom, depth: depth - 1, rng: &rng, rooms: &rooms)
        }
    }

    public static func generateBsp(arenaW: Double, arenaH: Double, minRoom: Double = 24.0, maxDepth: Int = 4, seed: UInt64 = 1) -> ArenaBspPlan {
        guard arenaW.isFinite, arenaH.isFinite, arenaW > 0, arenaH > 0 else {
            return ArenaBspPlan(rooms: [], totalRoomAreaFt2: 0, coverageRatio: 0)
        }
        let mr = (minRoom.isFinite && minRoom >= 8.0) ? minRoom : 24.0
        var rng: UInt64 = seed != 0 ? seed : 0x517CC1B727220A95
        var rooms: [ArenaRect2D] = []
        splitRecursive(ArenaRect2D(x: 0, y: 0, w: arenaW, h: arenaH), minRoom: mr, depth: max(0, min(5, maxDepth)), rng: &rng, rooms: &rooms)
        let area = rooms.reduce(0.0) { $0 + $1.w * $1.h }
        return ArenaBspPlan(rooms: rooms, totalRoomAreaFt2: area, coverageRatio: area / (arenaW * arenaH))
    }

    public static func lloydVoronoi(_ seeds: inout [ArenaPoint2D], arenaW: Double, arenaH: Double, gridRes: Int = 24, iterations: Int = 4) -> Int {
        guard !seeds.isEmpty, seeds.count <= maxSeeds, arenaW > 0, arenaH > 0 else { return 0 }
        let res = max(8, min(48, gridRes))
        let iters = max(0, min(16, iterations))
        for _ in 0..<iters {
            var sx = Array(repeating: 0.0, count: seeds.count)
            var sy = Array(repeating: 0.0, count: seeds.count)
            var cnt = Array(repeating: 0, count: seeds.count)
            for gy in 0..<res {
                let py = (Double(gy) + 0.5) * arenaH / Double(res)
                for gx in 0..<res {
                    let px = (Double(gx) + 0.5) * arenaW / Double(res)
                    var best = 0
                    var bestD2 = Double.greatestFiniteMagnitude
                    for s in 0..<seeds.count {
                        let dx = px - seeds[s].x
                        let dy = py - seeds[s].y
                        let d2 = dx * dx + dy * dy
                        if d2 < bestD2 { bestD2 = d2; best = s }
                    }
                    sx[best] += px
                    sy[best] += py
                    cnt[best] += 1
                }
            }
            for s in 0..<seeds.count where cnt[s] > 0 {
                seeds[s].x = sx[s] / Double(cnt[s])
                seeds[s].y = sy[s] / Double(cnt[s])
            }
        }
        return iters
    }

    public static func auditTopology(
        mode: ArenaTopologyMode, corridorWidthFt: Double, ceilingHeightFt: Double,
        riverY0: Double, riverY1: Double, bridgeY0: Double, bridgeY1: Double
    ) -> ArenaTopologyAudit {
        let pathOk = corridorWidthFt.isFinite && corridorWidthFt >= minPathWidthFt
        let archOk = mode != .tunnelPath || (ceilingHeightFt.isFinite && ceilingHeightFt >= minArchClearanceFt)
        var bridgeOk = true
        var bridgeLen = 0.0
        if mode == .bridgeConnector || mode == .dualHybrid {
            if riverY0.isFinite, riverY1.isFinite, riverY1 > riverY0, bridgeY0.isFinite, bridgeY1.isFinite {
                bridgeLen = bridgeY1 - bridgeY0
                bridgeOk = bridgeY0 <= riverY0 && bridgeY1 >= riverY1 && bridgeLen > 0.0
            } else {
                bridgeOk = false
            }
        }
        return ArenaTopologyAudit(valid: pathOk && archOk && bridgeOk, pathWidthOk: pathOk, bridgeSpanOk: bridgeOk, archClearanceOk: archOk, bridgeLengthFt: bridgeLen)
    }

    public static func inspirationCountryAllowed(_ countryName: String) -> Bool {
        let lower = countryName.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard !lower.isEmpty else { return false }
        return !blockedCountries.contains { lower.contains($0) }
    }
}
