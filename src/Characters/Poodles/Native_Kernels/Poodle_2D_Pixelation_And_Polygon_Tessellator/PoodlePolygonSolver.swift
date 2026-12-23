// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public struct PolyPoint2D {
    public let x: Double
    public let y: Double
}

public enum PoodlePolygonSolver {
    public static func cubicBezier(_ p0: PolyPoint2D, _ p1: PolyPoint2D, _ p2: PolyPoint2D, _ p3: PolyPoint2D, t: Double) -> PolyPoint2D {
        let u = min(max(t, 0.0), 1.0)
        let om = 1.0 - u
        let w0 = om * om * om
        let w1 = 3.0 * om * om * u
        let w2 = 3.0 * om * u * u
        let w3 = u * u * u
        return PolyPoint2D(
            x: w0 * p0.x + w1 * p1.x + w2 * p2.x + w3 * p3.x,
            y: w0 * p0.y + w1 * p1.y + w2 * p2.y + w3 * p3.y
        )
    }

    public static func signedArea(_ verts: [PolyPoint2D]) -> Double {
        guard verts.count >= 3 else { return 0.0 }
        var sum = 0.0
        for i in 0..<verts.count {
            let j = (i + 1) % verts.count
            sum += verts[i].x * verts[j].y - verts[j].x * verts[i].y
        }
        return 0.5 * sum
    }
}
