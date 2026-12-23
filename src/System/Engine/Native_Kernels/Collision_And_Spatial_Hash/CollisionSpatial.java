// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Collision, CCD & 16-ft Spatial Hash Kernel (Java 17)

package com.poodlerideadventure.system.engine.nativekernels.collision;

import java.util.*;

public final class CollisionSpatial {
    public static final double TEAROOM_DOOR_MIN_FT = 30.0;
    public static final double TEAROOM_DOOR_MAX_FT = 40.0;
    public static final double TEAROOM_CORRIDOR_Y_FT = 200.0;

    public record Vec2(double x, double y) {}
    public record Aabb(double minX, double minY, double maxX, double maxY, int id, int flags) {}
    public record Contact(boolean hit, double penetration, double nx, double ny, double mtvX, double mtvY, double toi) {}
    public record TeaRoomAudit(boolean eastDoorValid, boolean southDoorValid, boolean y200PathClear, int blockingObstacleId) {}

    public static Contact circleVsAabb(double cx, double cy, double radius, Aabb box) {
        if (radius <= 0.0 || !Double.isFinite(cx) || !Double.isFinite(cy))
            return new Contact(false, 0, 0, 0, 0, 0, 1.0);
        double clx = Math.max(box.minX(), Math.min(box.maxX(), cx));
        double cly = Math.max(box.minY(), Math.min(box.maxY(), cy));
        double dx = cx - clx, dy = cy - cly;
        double dsq = dx * dx + dy * dy;
        if (dsq >= radius * radius) return new Contact(false, 0, 0, 0, 0, 0, 1.0);
        double nx, ny, pen;
        if (dsq > 1e-12) {
            double dist = Math.sqrt(dsq);
            nx = dx / dist; ny = dy / dist; pen = radius - dist;
        } else {
            double dl = Math.abs(cx - box.minX()), dr = Math.abs(box.maxX() - cx);
            double db = Math.abs(cy - box.minY()), dt = Math.abs(box.maxY() - cy);
            double minD = dl; nx = -1; ny = 0;
            if (dr < minD) { minD = dr; nx = 1; ny = 0; }
            if (db < minD) { minD = db; nx = 0; ny = -1; }
            if (dt < minD) { minD = dt; nx = 0; ny = 1; }
            pen = radius + minD;
        }
        return new Contact(true, pen, nx, ny, nx * pen, ny * pen, 0.0);
    }

    public static TeaRoomAudit auditTeaRoomClearance(List<Aabb> tables, double eastDoorFt, double southDoorFt, double riderRadiusFt) {
        boolean eastOk = eastDoorFt >= TEAROOM_DOOR_MIN_FT && eastDoorFt <= TEAROOM_DOOR_MAX_FT;
        boolean southOk = southDoorFt >= TEAROOM_DOOR_MIN_FT && southDoorFt <= TEAROOM_DOOR_MAX_FT;
        double band = Math.max(0.5, riderRadiusFt);
        double minY = TEAROOM_CORRIDOR_Y_FT - band, maxY = TEAROOM_CORRIDOR_Y_FT + band;
        for (Aabb t : tables) {
            if (t.maxY() > minY && t.minY() < maxY) return new TeaRoomAudit(eastOk, southOk, false, t.id());
        }
        return new TeaRoomAudit(eastOk, southOk, true, -1);
    }
}
