// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Priority-Layered Surface Coordinate Resolver Kernel (Swift 5.9)

import Foundation

public struct SurfaceZone {
    public let areaId, priority, material: Int
    public let isCircle, indoor: Bool
    public let x0, y0, x1, y1: Double
}

public struct SurfaceQueryResult {
    public let material, matchedZoneIndex: Int
    public let indoor: Bool
    public let edgeDistanceFt, frictionMu, restitutionE: Double
}

public final class SurfaceBlueprintMap {
    private static let friction: [Double] = [
        0.58, 0.42, 0.48, 0.85, 0.80, 0.68, 0.26, 0.62,
        0.72, 0.66, 0.74, 0.78, 0.55, 0.34, 0.69, 0.52,
        0.70, 0.76, 0.64, 0.66, 0.71, 0.63, 0.30, 0.10,
        0.38, 0.32, 0.73, 0.92, 0.68, 0.54, 0.60, 0.82
    ]
    private static let restitution: [Double] = [
        0.42, 0.56, 0.52, 0.14, 0.18, 0.50, 0.48, 0.46,
        0.54, 0.16, 0.22, 0.18, 0.24, 0.08, 0.28, 0.12,
        0.51, 0.49, 0.38, 0.40, 0.48, 0.53, 0.10, 0.58,
        0.06, 0.09, 0.52, 0.65, 0.15, 0.11, 0.20, 0.36
    ]
    private var defaults = [1, 0, 0, 2, 14, 10, 5, 3, 10, 16, 0, 0, 0, 0, 0, 0]
    private var indoors = [true, true, true, true, false, false, true, true, false, false, true, true, true, true, true, true]
    private var zones: [SurfaceZone] = []

    public init() {}

    public func addRect(areaId: Int, priority: Int, material: Int, indoor: Bool,
                        minX: Double, minY: Double, maxX: Double, maxY: Double) -> Int {
        zones.append(SurfaceZone(areaId: areaId, priority: priority, material: material, isCircle: false,
                                 indoor: indoor, x0: min(minX, maxX), y0: min(minY, maxY), x1: max(minX, maxX), y1: max(minY, maxY)))
        return zones.count - 1
    }

    public func resolve(areaId: Int, xFt: Double, yFt: Double) -> SurfaceQueryResult {
        let safe = (areaId >= 0 && areaId < 16) ? areaId : 0
        var mat = defaults[safe], indoor = indoors[safe], matched = -1, edgeDist = 1000.0, bestPrio = Int.min
        for (i, z) in zones.enumerated() where z.areaId == areaId && z.priority >= bestPrio {
            if !z.isCircle {
                if xFt >= z.x0 && xFt <= z.x1 && yFt >= z.y0 && yFt <= z.y1 {
                    bestPrio = z.priority; mat = z.material; indoor = z.indoor; matched = i
                    edgeDist = min(min(xFt - z.x0, z.x1 - xFt), min(yFt - z.y0, z.y1 - yFt))
                }
            } else {
                let d = hypot(xFt - z.x0, yFt - z.y0)
                if d <= z.x1 { bestPrio = z.priority; mat = z.material; indoor = z.indoor; matched = i; edgeDist = z.x1 - d }
            }
        }
        return SurfaceQueryResult(material: mat, matchedZoneIndex: matched, indoor: indoor,
                                  edgeDistanceFt: edgeDist, frictionMu: Self.friction[mat & 31], restitutionE: Self.restitution[mat & 31])
    }
}
