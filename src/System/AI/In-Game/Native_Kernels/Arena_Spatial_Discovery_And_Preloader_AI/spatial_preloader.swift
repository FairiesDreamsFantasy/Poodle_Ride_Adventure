// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Arena Spatial Discovery & Predictive Preloader AI (Swift)

import Foundation

public enum SectorState: UInt8 {
    case unloaded = 0
    case queued = 1
    case resident = 2
    case pinned = 3
}

public struct Aabb2D {
    public let minX: Double
    public let minY: Double
    public let maxX: Double
    public let maxY: Double

    public var center: (Double, Double) {
        (0.5 * (minX + maxX), 0.5 * (minY + maxY))
    }

    public func distanceTo(px: Double, py: Double) -> Double {
        let dx = px < minX ? (minX - px) : (px > maxX ? (px - maxX) : 0.0)
        let dy = py < minY ? (minY - py) : (py > maxY ? (py - maxY) : 0.0)
        return hypot(dx, dy)
    }
}

public struct PortalAperture {
    public let portalId: UInt32
    public let fromSector: UInt32
    public let toSector: UInt32
    public let ax: Double
    public let ay: Double
    public let bx: Double
    public let by: Double
    public let isOpen: Bool
}

public final class SectorRecord {
    public let sectorId: UInt32
    public let levelIndex: UInt32
    public let mortonKey: UInt64
    public let bounds: Aabb2D
    public let footprintBytes: UInt64
    public var lastTouchTick: UInt64 = 0
    public var priorityScore: Double = 0.0
    public var state: SectorState
    public var discovered: Bool = false
    public var visibleNow: Bool = false

    public init(sectorId: UInt32, levelIndex: UInt32, mortonKey: UInt64, bounds: Aabb2D, footprintBytes: UInt64, state: SectorState) {
        self.sectorId = sectorId
        self.levelIndex = levelIndex
        self.mortonKey = mortonKey
        self.bounds = bounds
        self.footprintBytes = footprintBytes
        self.state = state
    }
}

public struct ObserverPose {
    public let x: Double
    public let y: Double
    public let vx: Double
    public let vy: Double
    public let headingRad: Double
    public let fovRad: Double
    public let maxViewDist: Double
    public let lookaheadSec: Double
    public let currentLevel: UInt32
    public let tick: UInt64
}

public struct StreamPlan {
    public var loadIds: [UInt32] = []
    public var evictIds: [UInt32] = []
    public var projectedBytes: UInt64 = 0
    public var visibleCount: UInt32 = 0
    public var discoveredCount: UInt32 = 0
}

public final class SpatialPreloaderEngine {
    public static let defaultBudgetBytes: UInt64 = 96 * 1024 * 1024

    private var sectors: [SectorRecord] = []
    private var portals: [PortalAperture] = []
    public let budgetBytes: UInt64
    public private(set) var residentBytes: UInt64 = 0
    public private(set) var evictionEvents: UInt64 = 0

    public init(budgetBytes: UInt64 = defaultBudgetBytes) {
        self.budgetBytes = budgetBytes > 0 ? budgetBytes : Self.defaultBudgetBytes
    }

    private static func part1by1(_ n: UInt32) -> UInt64 {
        var x = UInt64(n)
        x = (x | (x << 16)) & 0x0000_FFFF_0000_FFFF
        x = (x | (x << 8))  & 0x00FF_00FF_00FF_00FF
        x = (x | (x << 4))  & 0x0F0F_0F0F_0F0F_0F0F
        x = (x | (x << 2))  & 0x3333_3333_3333_3333
        x = (x | (x << 1))  & 0x5555_5555_5555_5555
        return x
    }

    private static func compact1by1(_ input: UInt64) -> UInt32 {
        var x = input & 0x5555_5555_5555_5555
        x = (x | (x >> 1))  & 0x3333_3333_3333_3333
        x = (x | (x >> 2))  & 0x0F0F_0F0F_0F0F_0F0F
        x = (x | (x >> 4))  & 0x00FF_00FF_00FF_00FF
        x = (x | (x >> 8))  & 0x0000_FFFF_0000_FFFF
        x = (x | (x >> 16)) & 0x0000_0000_FFFF_FFFF
        return UInt32(x)
    }

    public static func mortonEncode(gx: UInt32, gy: UInt32) -> UInt64 {
        part1by1(gx) | (part1by1(gy) << 1)
    }

    public static func mortonDecode(_ code: UInt64) -> (UInt32, UInt32) {
        (compact1by1(code), compact1by1(code >> 1))
    }

    @discardableResult
    public func registerSector(sectorId: UInt32, levelIndex: UInt32, bounds: Aabb2D, footprintBytes: UInt64, pinLevelZero: Bool) -> Bool {
        guard bounds.maxX >= bounds.minX, bounds.maxY >= bounds.minY else { return false }
        if sectors.contains(where: { $0.sectorId == sectorId }) { return false }
        let (cx, cy) = bounds.center
        let gx: UInt32 = cx >= -32768.0 ? UInt32(cx + 32768.0) : 0
        let gy: UInt32 = cy >= -32768.0 ? UInt32(cy + 32768.0) : 0
        let pinned = pinLevelZero && levelIndex == 0
        if pinned { residentBytes += footprintBytes }
        sectors.append(SectorRecord(
            sectorId: sectorId,
            levelIndex: levelIndex,
            mortonKey: Self.mortonEncode(gx: gx, gy: gy),
            bounds: bounds,
            footprintBytes: footprintBytes,
            state: pinned ? .pinned : .unloaded
        ))
        return true
    }

    public func registerPortal(_ portal: PortalAperture) {
        portals.append(portal)
    }

    public func isInFrustum(_ box: Aabb2D, observer obs: ObserverPose) -> Bool {
        let dist = box.distanceTo(px: obs.x, py: obs.y)
        if dist <= 1e-6 { return true }
        if dist > obs.maxViewDist { return false }
        let fx = cos(obs.headingRad)
        let fy = sin(obs.headingRad)
        let cosLimit = cos(0.5 * obs.fovRad)
        let corners = [
            (box.minX, box.minY), (box.maxX, box.minY),
            (box.maxX, box.maxY), (box.minX, box.maxY)
        ]
        for (x, y) in corners {
            let vx = x - obs.x
            let vy = y - obs.y
            let len = hypot(vx, vy)
            if len <= 1e-6 { return true }
            if ((vx * fx + vy * fy) / len) >= cosLimit && len <= obs.maxViewDist * 1.25 {
                return true
            }
        }
        let (cx0, cy0) = box.center
        let cx = cx0 - obs.x
        let cy = cy0 - obs.y
        let clen = hypot(cx, cy)
        return clen > 1e-6 && ((cx * fx + cy * fy) / clen) >= cosLimit
    }

    public func isPortalVisible(_ portal: PortalAperture, observer obs: ObserverPose) -> Bool {
        guard portal.isOpen else { return false }
        let dx = 0.5 * (portal.ax + portal.bx) - obs.x
        let dy = 0.5 * (portal.ay + portal.by) - obs.y
        let dist = hypot(dx, dy)
        if dist > obs.maxViewDist { return false }
        if dist <= 4.0 { return true }
        let dot = (dx * cos(obs.headingRad) + dy * sin(obs.headingRad)) / dist
        return dot >= cos(0.55 * obs.fovRad)
    }

    public func scoreSector(_ sec: SectorRecord, observer obs: ObserverPose, portalReachable: Bool) -> Double {
        if sec.levelIndex != obs.currentLevel {
            return sec.state == .pinned ? 10.0 : 0.01
        }
        let dNow = sec.bounds.distanceTo(px: obs.x, py: obs.y)
        let dFut = sec.bounds.distanceTo(px: obs.x + obs.vx * obs.lookaheadSec, py: obs.y + obs.vy * obs.lookaheadSec)
        let scale = max(obs.maxViewDist, 10.0)
        let prox = exp(-dNow / (0.45 * scale))
        let pred = exp(-dFut / (0.35 * scale))
        let (cx0, cy0) = sec.bounds.center
        let cx = cx0 - obs.x
        let cy = cy0 - obs.y
        let clen = hypot(cx, cy)
        let heading = clen > 1e-6
            ? 0.5 + 0.5 * ((cx * cos(obs.headingRad) + cy * sin(obs.headingRad)) / clen)
            : 0.5
        return (0.45 * prox + 0.40 * pred + 0.15 * heading)
            * (portalReachable ? 1.35 : 1.0)
            * (sec.state == .pinned ? 2.0 : 1.0)
            * 100.0
    }

    public func step(observer obs: ObserverPose, maxLoadsPerTick: Int = 2) -> StreamPlan {
        var plan = StreamPlan()
        var candidates: [SectorRecord] = []

        for sec in sectors {
            let portalOk = portals.contains {
                ($0.toSector == sec.sectorId || $0.fromSector == sec.sectorId) && isPortalVisible($0, observer: obs)
            }
            let vis = sec.levelIndex == obs.currentLevel && (isInFrustum(sec.bounds, observer: obs) || portalOk)
            sec.visibleNow = vis
            if vis {
                plan.visibleCount += 1
                sec.lastTouchTick = obs.tick
                if sec.bounds.distanceTo(px: obs.x, py: obs.y) <= 24.0 {
                    sec.discovered = true
                }
            }
            if sec.discovered { plan.discoveredCount += 1 }
            sec.priorityScore = scoreSector(sec, observer: obs, portalReachable: portalOk)
            if sec.state == .unloaded && sec.priorityScore >= 38.0 {
                candidates.append(sec)
            }
        }

        candidates.sort { $0.priorityScore > $1.priorityScore }
        let cap = maxLoadsPerTick > 0 ? maxLoadsPerTick : 2

        for target in candidates {
            if plan.loadIds.count >= cap { break }
            while residentBytes + target.footprintBytes > budgetBytes {
                let victim = sectors
                    .filter { $0.state == .resident && !$0.visibleNow }
                    .min { lhs, rhs in
                        lhs.lastTouchTick != rhs.lastTouchTick
                            ? lhs.lastTouchTick < rhs.lastTouchTick
                            : lhs.priorityScore < rhs.priorityScore
                    }
                guard let v = victim else { break }
                v.state = .unloaded
                residentBytes = residentBytes >= v.footprintBytes ? (residentBytes - v.footprintBytes) : 0
                evictionEvents += 1
                plan.evictIds.append(v.sectorId)
            }
            if residentBytes + target.footprintBytes <= budgetBytes {
                target.state = .resident
                target.lastTouchTick = obs.tick
                residentBytes += target.footprintBytes
                plan.loadIds.append(target.sectorId)
            }
        }

        plan.projectedBytes = residentBytes
        return plan
    }
}
