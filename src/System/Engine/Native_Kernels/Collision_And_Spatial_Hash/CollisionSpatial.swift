// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Collision, CCD & 16-ft Spatial Hash Kernel (Swift 5.9)

import Foundation

public struct Aabb2D {
    public let minX, minY, maxX, maxY: Double
    public let id: UInt32
}

public struct Contact2D {
    public let hit: Bool
    public let penetration, nx, ny, mtvX, mtvY, toi: Double
}

public struct TeaRoomAudit {
    public let eastDoorValid, southDoorValid, y200PathClear: Bool
    public let blockingObstacleId: Int
}

public enum CollisionKernel {
    public static let tearoomDoorMinFt = 30.0
    public static let tearoomDoorMaxFt = 40.0
    public static let tearoomCorridorYFt = 200.0

    public static func circleVsAabb(cx: Double, cy: Double, radius: Double, box: Aabb2D) -> Contact2D {
        guard radius > 0.0, cx.isFinite, cy.isFinite else {
            return Contact2D(hit: false, penetration: 0, nx: 0, ny: 0, mtvX: 0, mtvY: 0, toi: 1.0)
        }
        let clx = min(box.maxX, max(box.minX, cx))
        let cly = min(box.maxY, max(box.minY, cy))
        let dx = cx - clx, dy = cy - cly
        let dsq = dx * dx + dy * dy
        if dsq >= radius * radius {
            return Contact2D(hit: false, penetration: 0, nx: 0, ny: 0, mtvX: 0, mtvY: 0, toi: 1.0)
        }
        let nx, ny, pen: Double
        if dsq > 1e-12 {
            let d = sqrt(dsq)
            nx = dx / d; ny = dy / d; pen = radius - d
        } else {
            let dl = abs(cx - box.minX), dr = abs(box.maxX - cx)
            let db = abs(cy - box.minY), dt = abs(box.maxY - cy)
            var minD = dl; var mx = -1.0; var my = 0.0
            if dr < minD { minD = dr; mx = 1.0; my = 0.0 }
            if db < minD { minD = db; mx = 0.0; my = -1.0 }
            if dt < minD { minD = dt; mx = 0.0; my = 1.0 }
            nx = mx; ny = my; pen = radius + minD
        }
        return Contact2D(hit: true, penetration: pen, nx: nx, ny: ny, mtvX: nx * pen, mtvY: ny * pen, toi: 0.0)
    }

    public static func auditTeaRoom(tables: [Aabb2D], eastDoorFt: Double, southDoorFt: Double, riderRadiusFt: Double = 2.5) -> TeaRoomAudit {
        let eastOk = eastDoorFt >= tearoomDoorMinFt && eastDoorFt <= tearoomDoorMaxFt
        let southOk = southDoorFt >= tearoomDoorMinFt && southDoorFt <= tearoomDoorMaxFt
        let band = max(0.5, riderRadiusFt)
        let minY = tearoomCorridorYFt - band, maxY = tearoomCorridorYFt + band
        for t in tables where t.maxY > minY && t.minY < maxY {
            return TeaRoomAudit(eastDoorValid: eastOk, southDoorValid: southOk, y200PathClear: false, blockingObstacleId: Int(t.id))
        }
        return TeaRoomAudit(eastDoorValid: eastOk, southDoorValid: southOk, y200PathClear: true, blockingObstacleId: -1)
    }
}
