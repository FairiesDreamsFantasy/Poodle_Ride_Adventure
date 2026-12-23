// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum RiderRenderCategory: Int {
    case primaryBabylonFree = 0
    case uncategorizedPreserved = 1
    case babylonianQuarantined = 2
}

public struct RiderVec3 {
    public let x: Double
    public let y: Double
    public let z: Double
}

public struct RiderVec2 {
    public let x: Double
    public let y: Double
}

public struct RiderRenderProjectionInput {
    public let worldPoint: RiderVec3
    public let cameraOrigin: RiderVec3
    public let yawRad: Double
    public let pitchRad: Double
    public let focalLengthPx: Double
    public let viewportCenterX: Double
    public let viewportCenterY: Double
    public let pixelGridSize: Double
}

public struct RiderProjectedPixelPoint {
    public let screenX: Double
    public let screenY: Double
    public let quantizedX: Double
    public let quantizedY: Double
    public let cameraDepth: Double
    public let inFrontOfCamera: Bool
}

public struct PhilipGeometrySpec {
    public let canonicalId: String
    public let preservedCategory: RiderRenderCategory
    public let isBabylonFree: Bool
    public let cameraHeightOffset: Double
    public let eyeLevelOffset: Double
    public let fieldOfViewDeg: Double
}

public enum RiderRenderPipeline {
    private static func quantize(_ value: Double, grid: Double) -> Double {
        let g = max(1.0, grid)
        return floor(value / g + 0.5) * g
    }

    public static func projectAndPixelate(
        _ input: RiderRenderProjectionInput
    ) -> RiderProjectedPixelPoint {
        let dx = input.worldPoint.x - input.cameraOrigin.x
        let dy = input.worldPoint.y - input.cameraOrigin.y
        let dz = input.worldPoint.z - input.cameraOrigin.z

        let cosY = cos(input.yawRad)
        let sinY = sin(input.yawRad)
        let cosP = cos(input.pitchRad)
        let sinP = sin(input.pitchRad)

        let vx = dx * cosY - dz * sinY
        let vzYaw = dx * sinY + dz * cosY
        let vy = dy * cosP - vzYaw * sinP
        let vz = dy * sinP + vzYaw * cosP

        if vz <= 0.1 {
            return RiderProjectedPixelPoint(
                screenX: 0.0,
                screenY: 0.0,
                quantizedX: 0.0,
                quantizedY: 0.0,
                cameraDepth: vz,
                inFrontOfCamera: false
            )
        }

        let f = max(50.0, input.focalLengthPx)
        let sx = input.viewportCenterX + (vx / vz) * f
        let sy = input.viewportCenterY - (vy / vz) * f
        return RiderProjectedPixelPoint(
            screenX: sx,
            screenY: sy,
            quantizedX: quantize(sx, grid: input.pixelGridSize),
            quantizedY: quantize(sy, grid: input.pixelGridSize),
            cameraDepth: vz,
            inFrontOfCamera: true
        )
    }

    public static func polygonSignedArea(_ vertices: [RiderVec2]) -> Double {
        let n = vertices.count
        if n < 3 { return 0.0 }
        var twice = 0.0
        for i in 0..<n {
            let j = (i + 1) % n
            twice += vertices[i].x * vertices[j].y - vertices[j].x * vertices[i].y
        }
        return 0.5 * twice
    }

    public static func isCcwWinding(_ vertices: [RiderVec2]) -> Bool {
        return polygonSignedArea(vertices) > 1e-9
    }

    public static func blendLimbAngleDeg(
        baseDeg: Double,
        strideAmpDeg: Double,
        phaseRad: Double,
        lean01: Double
    ) -> Double {
        let l = max(0.0, min(1.0, lean01))
        return baseDeg + strideAmpDeg * sin(phaseRad) + l * 14.0
    }

    public static func getPreservedPhilipSpec() -> PhilipGeometrySpec {
        return PhilipGeometrySpec(
            canonicalId: "philip",
            preservedCategory: .uncategorizedPreserved,
            isBabylonFree: false,
            cameraHeightOffset: 66.0,
            eyeLevelOffset: 3.5,
            fieldOfViewDeg: 95.0
        )
    }
}
