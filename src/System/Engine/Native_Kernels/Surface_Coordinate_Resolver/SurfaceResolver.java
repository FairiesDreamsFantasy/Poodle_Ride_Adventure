// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Priority-Layered Surface Coordinate Resolver Kernel (Java 17)

package com.poodlerideadventure.system.engine.nativekernels.surfaces;

import java.util.*;

public final class SurfaceResolver {
    private static final double[] FRICTION = {
        0.58, 0.42, 0.48, 0.85, 0.80, 0.68, 0.26, 0.62,
        0.72, 0.66, 0.74, 0.78, 0.55, 0.34, 0.69, 0.52,
        0.70, 0.76, 0.64, 0.66, 0.71, 0.63, 0.30, 0.10,
        0.38, 0.32, 0.73, 0.92, 0.68, 0.54, 0.60, 0.82
    };
    private static final double[] RESTITUTION = {
        0.42, 0.56, 0.52, 0.14, 0.18, 0.50, 0.48, 0.46,
        0.54, 0.16, 0.22, 0.18, 0.24, 0.08, 0.28, 0.12,
        0.51, 0.49, 0.38, 0.40, 0.48, 0.53, 0.10, 0.58,
        0.06, 0.09, 0.52, 0.65, 0.15, 0.11, 0.20, 0.36
    };

    public record Zone(int areaId, int priority, boolean isCircle, int material, boolean indoor, double x0, double y0, double x1, double y1) {}
    public record QueryResult(int material, boolean indoor, int matchedZoneIndex, double edgeDistanceFt, double frictionMu, double restitutionE) {}

    private final int[] defaults = new int[16];
    private final boolean[] indoors = new boolean[16];
    private final List<Zone> zones = new ArrayList<>();

    public SurfaceResolver() {
        Arrays.fill(indoors, true);
        defaults[0] = 1; defaults[3] = 2; defaults[4] = 14; indoors[4] = false;
        defaults[5] = 10; indoors[5] = false; defaults[6] = 5; defaults[7] = 3;
        defaults[8] = 10; indoors[8] = false; defaults[9] = 16; indoors[9] = false;
    }

    public int addRect(int areaId, int priority, int material, boolean indoor, double minX, double minY, double maxX, double maxY) {
        zones.add(new Zone(areaId, priority, false, material, indoor, Math.min(minX, maxX), Math.min(minY, maxY), Math.max(minX, maxX), Math.max(minY, maxY)));
        return zones.size() - 1;
    }

    public QueryResult resolve(int areaId, double xFt, double yFt) {
        int safe = (areaId >= 0 && areaId < 16) ? areaId : 0;
        int mat = defaults[safe], matched = -1, bestPrio = Integer.MIN_VALUE;
        boolean indoor = indoors[safe];
        double edgeDist = 1000.0;
        for (int i = 0; i < zones.size(); i++) {
            Zone z = zones.get(i);
            if (z.areaId() != areaId || z.priority() < bestPrio) continue;
            if (!z.isCircle()) {
                if (xFt >= z.x0() && xFt <= z.x1() && yFt >= z.y0() && yFt <= z.y1()) {
                    bestPrio = z.priority(); mat = z.material(); indoor = z.indoor(); matched = i;
                    edgeDist = Math.min(Math.min(xFt - z.x0(), z.x1() - xFt), Math.min(yFt - z.y0(), z.y1() - yFt));
                }
            } else {
                double d = Math.hypot(xFt - z.x0(), yFt - z.y0());
                if (d <= z.x1()) { bestPrio = z.priority(); mat = z.material(); indoor = z.indoor(); matched = i; edgeDist = z.x1() - d; }
            }
        }
        return new QueryResult(mat, indoor, matched, edgeDist, FRICTION[mat & 31], RESTITUTION[mat & 31]);
    }
}
