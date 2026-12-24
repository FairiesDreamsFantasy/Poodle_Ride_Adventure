// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.riders.render;

import java.util.List;

public final class RiderRenderPipeline {
    public enum RiderCategory {
        PRIMARY_BABYLON_FREE,
        UNCATEGORIZED_PRESERVED,
        BABYLONIAN_QUARANTINED
    }

    public record Vec3(double x, double y, double z) {}
    public record Vec2(double x, double y) {}

    public record RenderProjectionInput(
        Vec3 worldPoint,
        Vec3 cameraOrigin,
        double yawRad,
        double pitchRad,
        double focalLengthPx,
        double viewportCenterX,
        double viewportCenterY,
        double pixelGridSize
    ) {}

    public record ProjectedPixelPoint(
        double screenX,
        double screenY,
        double quantizedX,
        double quantizedY,
        double cameraDepth,
        boolean inFrontOfCamera
    ) {}

    public record PhilipGeometrySpec(
        String canonicalId,
        RiderCategory preservedCategory,
        boolean isBabylonFree,
        double cameraHeightOffset,
        double eyeLevelOffset,
        double fieldOfViewDeg
    ) {}

    private RiderRenderPipeline() {}

    private static double quantize(double value, double grid) {
        double g = Math.max(1.0, grid);
        return Math.floor(value / g + 0.5) * g;
    }

    public static ProjectedPixelPoint projectAndPixelate(RenderProjectionInput input) {
        double dx = input.worldPoint().x() - input.cameraOrigin().x();
        double dy = input.worldPoint().y() - input.cameraOrigin().y();
        double dz = input.worldPoint().z() - input.cameraOrigin().z();

        double cosY = Math.cos(input.yawRad());
        double sinY = Math.sin(input.yawRad());
        double cosP = Math.cos(input.pitchRad());
        double sinP = Math.sin(input.pitchRad());

        double vx = dx * cosY - dz * sinY;
        double vzYaw = dx * sinY + dz * cosY;
        double vy = dy * cosP - vzYaw * sinP;
        double vz = dy * sinP + vzYaw * cosP;

        if (vz <= 0.1) {
            return new ProjectedPixelPoint(0.0, 0.0, 0.0, 0.0, vz, false);
        }

        double f = Math.max(50.0, input.focalLengthPx());
        double sx = input.viewportCenterX() + (vx / vz) * f;
        double sy = input.viewportCenterY() - (vy / vz) * f;
        return new ProjectedPixelPoint(
            sx,
            sy,
            quantize(sx, input.pixelGridSize()),
            quantize(sy, input.pixelGridSize()),
            vz,
            true
        );
    }

    public static double polygonSignedArea(List<Vec2> vertices) {
        int n = vertices.size();
        if (n < 3) return 0.0;
        double twice = 0.0;
        for (int i = 0; i < n; i++) {
            int j = (i + 1) % n;
            twice += (vertices.get(i).x() * vertices.get(j).y())
                - (vertices.get(j).x() * vertices.get(i).y());
        }
        return 0.5 * twice;
    }

    public static boolean isCcwWinding(List<Vec2> vertices) {
        return polygonSignedArea(vertices) > 1e-9;
    }

    public static double blendLimbAngleDeg(
        double baseDeg,
        double strideAmpDeg,
        double phaseRad,
        double lean01
    ) {
        double l = Math.max(0.0, Math.min(1.0, lean01));
        return baseDeg + strideAmpDeg * Math.sin(phaseRad) + l * 14.0;
    }

    public static PhilipGeometrySpec getPreservedPhilipSpec() {
        return new PhilipGeometrySpec(
            "philip",
            RiderCategory.UNCATEGORIZED_PRESERVED,
            false,
            66.0,
            3.5,
            95.0
        );
    }
}
