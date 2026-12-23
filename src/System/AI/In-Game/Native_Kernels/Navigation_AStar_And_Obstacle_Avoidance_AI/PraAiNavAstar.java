// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Navigation A* & Obstacle Avoidance AI (Java)

package com.poodlerideadventure.systemai.navigationastar;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

public final class PraAiNavAstar {

    public static final double CEDELLA_DEG_PER_SEC = 180.0;
    public static final double SECTOR_STEP_DEG = 45.0;
    public static final double SKY_RAMP_WIDTH_FT = 19.5;
    private static final double SQRT2 = Math.sqrt(2.0);

    public record GridPoint(int x, int y) {}
    public record ObstacleCircle(double centerX, double centerY, double radiusFt) {}
    public record PathResult(boolean found, int expandedNodes, double totalCost, List<GridPoint> path) {}
    public record SteeringState(double headingDeg, int sectorIndex, boolean announceSectorChange, double velX, double velY) {}

    private final int width;
    private final int height;
    private final boolean[] blocked;

    public PraAiNavAstar(int width, int height) {
        this.width = Math.max(1, width);
        this.height = Math.max(1, height);
        this.blocked = new boolean[this.width * this.height];
    }

    public void setBlocked(int x, int y, boolean isBlocked) {
        if (x < 0 || y < 0 || x >= width || y >= height) return;
        blocked[y * width + x] = isBlocked;
    }

    public boolean isWalkable(int x, int y) {
        return x >= 0 && y >= 0 && x < width && y < height && !blocked[y * width + x];
    }

    public static double octileHeuristic(GridPoint a, GridPoint b) {
        double dx = Math.abs(b.x() - a.x());
        double dy = Math.abs(b.y() - a.y());
        return Math.max(dx, dy) + (SQRT2 - 1.0) * Math.min(dx, dy);
    }

    public boolean hasLineOfSight(GridPoint a, GridPoint b) {
        int x0 = a.x(), y0 = a.y();
        int dx = Math.abs(b.x() - a.x()), dy = Math.abs(b.y() - a.y());
        int sx = a.x() < b.x() ? 1 : -1;
        int sy = a.y() < b.y() ? 1 : -1;
        int err = dx - dy;

        while (true) {
            if (!isWalkable(x0, y0)) return false;
            if (x0 == b.x() && y0 == b.y()) return true;
            int e2 = 2 * err;
            boolean stepX = e2 > -dy;
            boolean stepY = e2 < dx;
            if (stepX && stepY && (!isWalkable(x0 + sx, y0) || !isWalkable(x0, y0 + sy))) return false;
            if (stepX) { err -= dy; x0 += sx; }
            if (stepY) { err += dx; y0 += sy; }
        }
    }

    public PathResult findPath(GridPoint start, GridPoint goal) {
        if (!isWalkable(start.x(), start.y()) || !isWalkable(goal.x(), goal.y())) {
            return new PathResult(false, 0, 0.0, List.of());
        }
        int total = width * height;
        int startIdx = start.y() * width + start.x();
        int goalIdx = goal.y() * width + goal.x();

        double[] gScore = new double[total];
        int[] cameFrom = new int[total];
        boolean[] closed = new boolean[total];
        Arrays.fill(gScore, Double.MAX_VALUE);
        Arrays.fill(cameFrom, -1);

        record Entry(int idx, double f) {}
        PriorityQueue<Entry> open = new PriorityQueue<>(Comparator.comparingDouble(Entry::f));
        gScore[startIdx] = 0.0;
        open.add(new Entry(startIdx, octileHeuristic(start, goal)));

        int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1},{1,1},{1,-1},{-1,1},{-1,-1}};
        int expanded = 0;

        while (!open.isEmpty()) {
            Entry cur = open.poll();
            if (closed[cur.idx]) continue;
            closed[cur.idx] = true;
            expanded++;

            if (cur.idx == goalIdx) {
                List<GridPoint> path = new ArrayList<>();
                int node = goalIdx;
                while (node >= 0) {
                    path.add(new GridPoint(node % width, node / width));
                    if (node == startIdx) break;
                    node = cameFrom[node];
                }
                Collections.reverse(path);
                return new PathResult(true, expanded, gScore[goalIdx], path);
            }

            int cx = cur.idx % width, cy = cur.idx / width;
            for (int[] d : dirs) {
                int nx = cx + d[0], ny = cy + d[1];
                if (!isWalkable(nx, ny)) continue;
                if (d[0] != 0 && d[1] != 0 && (!isWalkable(cx + d[0], cy) || !isWalkable(cx, cy + d[1]))) continue;
                int nIdx = ny * width + nx;
                if (closed[nIdx]) continue;
                double step = (d[0] != 0 && d[1] != 0) ? SQRT2 : 1.0;
                double tentative = gScore[cur.idx] + step;
                if (tentative < gScore[nIdx]) {
                    cameFrom[nIdx] = cur.idx;
                    gScore[nIdx] = tentative;
                    open.add(new Entry(nIdx, tentative + octileHeuristic(new GridPoint(nx, ny), goal)));
                }
            }
        }
        return new PathResult(false, expanded, 0.0, List.of());
    }

    public static double normalizeDeg(double deg) {
        double r = deg % 360.0;
        return r < 0.0 ? r + 360.0 : r;
    }

    public static int headingSector(double deg) {
        return ((int) Math.floor((normalizeDeg(deg) + 22.5) / SECTOR_STEP_DEG)) % 8;
    }

    public static SteeringState stepCedellaJoystick(
        double currentHeadingDeg, int rotateDir, double forwardInput, double speedFtS, double dtSec
    ) {
        double prev = normalizeDeg(currentHeadingDeg);
        int prevSec = headingSector(prev);
        int dir = Integer.compare(rotateDir, 0);
        double next = normalizeDeg(prev + dir * CEDELLA_DEG_PER_SEC * Math.max(0.0, dtSec));
        int nextSec = headingSector(next);
        double rad = Math.toRadians(next);
        double fwd = Math.max(-1.0, Math.min(1.0, forwardInput));
        return new SteeringState(next, nextSec, nextSec != prevSec, Math.sin(rad) * fwd * speedFtS, -Math.cos(rad) * fwd * speedFtS);
    }

    public static SteeringState stepDiscreteArrow(double currentHeadingDeg, int turnSteps, double stepUnits) {
        int prevSec = headingSector(currentHeadingDeg);
        double snapped = normalizeDeg((prevSec + turnSteps) * SECTOR_STEP_DEG);
        int nextSec = headingSector(snapped);
        double rad = Math.toRadians(snapped);
        return new SteeringState(snapped, nextSec, nextSec != prevSec, Math.sin(rad) * stepUnits, -Math.cos(rad) * stepUnits);
    }

    public static boolean verifyTeaRoomClearance(List<ObstacleCircle> tables, double doorwayThresholdFt, double corridorY) {
        if (doorwayThresholdFt < 30.0 || doorwayThresholdFt > 40.0) return false;
        for (ObstacleCircle t : tables) {
            if (Math.abs(t.centerY() - corridorY) < t.radiusFt() + 4.0) return false;
        }
        return true;
    }

    public static boolean pointOnSkyRamp(double relXFt, double rampWidthFt) {
        return Math.abs(rampWidthFt - SKY_RAMP_WIDTH_FT) <= 1e-6 && Math.abs(relXFt) <= 0.5 * rampWidthFt;
    }
}
