// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.ai.arena;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;

public final class ArenaBspVoronoi {
    public static final int MAX_ROOMS = 32;
    public static final int MAX_SEEDS = 24;
    public static final double MIN_PATH_WIDTH_FT = 12.0;
    public static final double MIN_ARCH_CLEARANCE_FT = 14.0;

    private static final String[] BLOCKED_COUNTRIES = {
        "iran", "russia", "russian federation", "north korea", "dprk", "saudi arabia"
    };

    public enum TopologyMode { PATH, EXPLORATORY, DUAL_HYBRID, TUNNEL_PATH, BRIDGE_CONNECTOR, TERRACED_SANCTUARY }
    public record Rect2D(double x, double y, double w, double h) {}
    public static final class Point2D {
        public double x;
        public double y;
        public Point2D(double x, double y) { this.x = x; this.y = y; }
    }
    public record BspPlan(List<Rect2D> rooms, double totalRoomAreaFt2, double coverageRatio) {}
    public record TopologyAudit(boolean valid, boolean pathWidthOk, boolean bridgeSpanOk, boolean archClearanceOk, double bridgeLengthFt) {}

    private ArenaBspVoronoi() {}

    public static long xorshift64(long[] state) {
        long x = state[0] != 0L ? state[0] : 0x2545F4914F6CDD1DL;
        x ^= (x >>> 12);
        x ^= (x << 25);
        x ^= (x >>> 27);
        state[0] = x;
        return x * 2685821657736338717L;
    }

    private static double randUnit(long[] rng) {
        return (xorshift64(rng) >>> 11) / 9007199254740992.0;
    }

    private static void splitRecursive(Rect2D r, double minRoom, int depth, long[] rng, List<Rect2D> rooms) {
        if (rooms.size() >= MAX_ROOMS) return;
        boolean canX = r.w() >= minRoom * 2.2;
        boolean canY = r.h() >= minRoom * 2.2;
        if (depth <= 0 || (!canX && !canY) || rooms.size() + 1 >= MAX_ROOMS) {
            double pad = minRoom * 0.08;
            double rw = r.w() - pad * 2.0;
            double rh = r.h() - pad * 2.0;
            if (rw > 2.0 && rh > 2.0) rooms.add(new Rect2D(r.x() + pad, r.y() + pad, rw, rh));
            return;
        }
        boolean splitV = (canX && canY)
            ? (r.w() > r.h() * 1.15 || (r.h() <= r.w() * 1.15 && randUnit(rng) < 0.5))
            : canX;
        double frac = 0.35 + randUnit(rng) * 0.30;
        if (splitV) {
            double cut = Math.max(minRoom, Math.min(r.w() - minRoom, r.w() * frac));
            splitRecursive(new Rect2D(r.x(), r.y(), cut, r.h()), minRoom, depth - 1, rng, rooms);
            splitRecursive(new Rect2D(r.x() + cut, r.y(), r.w() - cut, r.h()), minRoom, depth - 1, rng, rooms);
        } else {
            double cut = Math.max(minRoom, Math.min(r.h() - minRoom, r.h() * frac));
            splitRecursive(new Rect2D(r.x(), r.y(), r.w(), cut), minRoom, depth - 1, rng, rooms);
            splitRecursive(new Rect2D(r.x(), r.y() + cut, r.w(), r.h() - cut), minRoom, depth - 1, rng, rooms);
        }
    }

    public static BspPlan generateBsp(double arenaW, double arenaH, double minRoom, int maxDepth, long seed) {
        if (!Double.isFinite(arenaW) || !Double.isFinite(arenaH) || arenaW <= 0.0 || arenaH <= 0.0) {
            return new BspPlan(List.of(), 0.0, 0.0);
        }
        double mr = Double.isFinite(minRoom) && minRoom >= 8.0 ? minRoom : 24.0;
        long[] rng = { seed != 0L ? seed : 0x517CC1B727220A95L };
        List<Rect2D> rooms = new ArrayList<>(MAX_ROOMS);
        splitRecursive(new Rect2D(0.0, 0.0, arenaW, arenaH), mr, Math.max(0, Math.min(5, maxDepth)), rng, rooms);
        double area = 0.0;
        for (Rect2D r : rooms) area += r.w() * r.h();
        return new BspPlan(rooms, area, area / (arenaW * arenaH));
    }

    public static int lloydVoronoi(Point2D[] seeds, double arenaW, double arenaH, int gridRes, int iterations) {
        if (seeds == null || seeds.length == 0 || seeds.length > MAX_SEEDS || arenaW <= 0.0 || arenaH <= 0.0) return 0;
        int res = Math.max(8, Math.min(48, gridRes));
        int iters = Math.max(0, Math.min(16, iterations));
        double[] sx = new double[seeds.length];
        double[] sy = new double[seeds.length];
        int[] cnt = new int[seeds.length];

        for (int it = 0; it < iters; it++) {
            Arrays.fill(sx, 0.0);
            Arrays.fill(sy, 0.0);
            Arrays.fill(cnt, 0);
            for (int gy = 0; gy < res; gy++) {
                double py = (gy + 0.5) * arenaH / res;
                for (int gx = 0; gx < res; gx++) {
                    double px = (gx + 0.5) * arenaW / res;
                    int best = 0;
                    double bestD2 = Double.MAX_VALUE;
                    for (int s = 0; s < seeds.length; s++) {
                        double dx = px - seeds[s].x;
                        double dy = py - seeds[s].y;
                        double d2 = dx * dx + dy * dy;
                        if (d2 < bestD2) { bestD2 = d2; best = s; }
                    }
                    sx[best] += px;
                    sy[best] += py;
                    cnt[best]++;
                }
            }
            for (int s = 0; s < seeds.length; s++) {
                if (cnt[s] > 0) {
                    seeds[s].x = sx[s] / cnt[s];
                    seeds[s].y = sy[s] / cnt[s];
                }
            }
        }
        return iters;
    }

    public static TopologyAudit auditTopology(
        TopologyMode mode, double corridorW, double ceilingH,
        double riverY0, double riverY1, double bridgeY0, double bridgeY1
    ) {
        boolean pathOk = Double.isFinite(corridorW) && corridorW >= MIN_PATH_WIDTH_FT;
        boolean archOk = mode != TopologyMode.TUNNEL_PATH || (Double.isFinite(ceilingH) && ceilingH >= MIN_ARCH_CLEARANCE_FT);
        boolean bridgeOk = true;
        double bridgeLen = 0.0;
        if (mode == TopologyMode.BRIDGE_CONNECTOR || mode == TopologyMode.DUAL_HYBRID) {
            if (Double.isFinite(riverY0) && Double.isFinite(riverY1) && riverY1 > riverY0
                && Double.isFinite(bridgeY0) && Double.isFinite(bridgeY1)) {
                bridgeLen = bridgeY1 - bridgeY0;
                bridgeOk = bridgeY0 <= riverY0 && bridgeY1 >= riverY1 && bridgeLen > 0.0;
            } else bridgeOk = false;
        }
        return new TopologyAudit(pathOk && archOk && bridgeOk, pathOk, bridgeOk, archOk, bridgeLen);
    }

    public static boolean inspirationCountryAllowed(String countryName) {
        if (countryName == null || countryName.isBlank()) return false;
        String lower = countryName.toLowerCase(Locale.ROOT);
        for (String b : BLOCKED_COUNTRIES) {
            if (lower.contains(b)) return false;
        }
        return true;
    }
}
