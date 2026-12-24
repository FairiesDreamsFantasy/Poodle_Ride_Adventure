// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Arena Spatial Discovery & Predictive Preloader AI (Java)

package com.poodlerideadventure.ai.stream;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public final class SpatialPreloaderEngine {
    public static final long DEFAULT_BUDGET_BYTES = 96L * 1024L * 1024L;

    public enum SectorState {
        UNLOADED, QUEUED, RESIDENT, PINNED
    }

    public record Aabb2D(double minX, double minY, double maxX, double maxY) {
        public double centerX() { return 0.5 * (minX + maxX); }
        public double centerY() { return 0.5 * (minY + maxY); }

        public double distanceTo(double px, double py) {
            double dx = px < minX ? minX - px : (px > maxX ? px - maxX : 0.0);
            double dy = py < minY ? minY - py : (py > maxY ? py - maxY : 0.0);
            return Math.hypot(dx, dy);
        }
    }

    public record PortalAperture(
        int portalId, int fromSector, int toSector,
        double ax, double ay, double bx, double by, boolean isOpen
    ) {}

    public static final class SectorRecord {
        public final int sectorId;
        public final int levelIndex;
        public final long mortonKey;
        public final Aabb2D bounds;
        public final long footprintBytes;
        public long lastTouchTick;
        public double priorityScore;
        public SectorState state;
        public boolean discovered;
        public boolean visibleNow;

        public SectorRecord(int sectorId, int levelIndex, long mortonKey, Aabb2D bounds, long footprintBytes, SectorState state) {
            this.sectorId = sectorId;
            this.levelIndex = levelIndex;
            this.mortonKey = mortonKey;
            this.bounds = bounds;
            this.footprintBytes = footprintBytes;
            this.state = state;
        }
    }

    public record ObserverPose(
        double x, double y, double vx, double vy,
        double headingRad, double fovRad, double maxViewDist,
        double lookaheadSec, int currentLevel, long tick
    ) {}

    public static final class StreamPlan {
        public final List<Integer> loadIds = new ArrayList<>();
        public final List<Integer> evictIds = new ArrayList<>();
        public long projectedBytes;
        public int visibleCount;
        public int discoveredCount;
    }

    private final List<SectorRecord> sectors = new ArrayList<>();
    private final List<PortalAperture> portals = new ArrayList<>();
    private final long budgetBytes;
    private long residentBytes;
    private long evictionEvents;

    public SpatialPreloaderEngine(long budgetBytes) {
        this.budgetBytes = budgetBytes > 0L ? budgetBytes : DEFAULT_BUDGET_BYTES;
    }

    private static long part1by1(int n) {
        long x = Integer.toUnsignedLong(n);
        x = (x | (x << 16)) & 0x0000FFFF0000FFFFL;
        x = (x | (x << 8))  & 0x00FF00FF00FF00FFL;
        x = (x | (x << 4))  & 0x0F0F0F0F0F0F0F0FL;
        x = (x | (x << 2))  & 0x3333333333333333L;
        x = (x | (x << 1))  & 0x5555555555555555L;
        return x;
    }

    private static int compact1by1(long x) {
        x &= 0x5555555555555555L;
        x = (x | (x >>> 1))  & 0x3333333333333333L;
        x = (x | (x >>> 2))  & 0x0F0F0F0F0F0F0F0FL;
        x = (x | (x >>> 4))  & 0x00FF00FF00FF00FFL;
        x = (x | (x >>> 8))  & 0x0000FFFF0000FFFFL;
        x = (x | (x >>> 16)) & 0x00000000FFFFFFFFL;
        return (int) x;
    }

    public static long mortonEncode(int gx, int gy) {
        return part1by1(gx) | (part1by1(gy) << 1);
    }

    public static int[] mortonDecode(long code) {
        return new int[] { compact1by1(code), compact1by1(code >>> 1) };
    }

    public boolean registerSector(int sectorId, int levelIndex, Aabb2D bounds, long footprintBytes, boolean pinLevelZero) {
        if (bounds.maxX() < bounds.minX() || bounds.maxY() < bounds.minY()) {
            return false;
        }
        for (SectorRecord s : sectors) {
            if (s.sectorId == sectorId) return false;
        }
        int gx = bounds.centerX() >= -32768.0 ? (int) (bounds.centerX() + 32768.0) : 0;
        int gy = bounds.centerY() >= -32768.0 ? (int) (bounds.centerY() + 32768.0) : 0;
        boolean pinned = pinLevelZero && levelIndex == 0;
        if (pinned) residentBytes += footprintBytes;
        sectors.add(new SectorRecord(
            sectorId, levelIndex, mortonEncode(gx, gy), bounds, footprintBytes,
            pinned ? SectorState.PINNED : SectorState.UNLOADED
        ));
        return true;
    }

    public void registerPortal(PortalAperture portal) {
        portals.add(portal);
    }

    public boolean isInFrustum(Aabb2D box, ObserverPose obs) {
        double dist = box.distanceTo(obs.x(), obs.y());
        if (dist <= 1e-6) return true;
        if (dist > obs.maxViewDist()) return false;
        double fx = Math.cos(obs.headingRad());
        double fy = Math.sin(obs.headingRad());
        double cosLimit = Math.cos(0.5 * obs.fovRad());
        double[][] corners = {
            { box.minX(), box.minY() }, { box.maxX(), box.minY() },
            { box.maxX(), box.maxY() }, { box.minX(), box.maxY() }
        };
        for (double[] c : corners) {
            double vx = c[0] - obs.x();
            double vy = c[1] - obs.y();
            double len = Math.hypot(vx, vy);
            if (len <= 1e-6) return true;
            if (((vx * fx + vy * fy) / len) >= cosLimit && len <= obs.maxViewDist() * 1.25) {
                return true;
            }
        }
        double cx = box.centerX() - obs.x();
        double cy = box.centerY() - obs.y();
        double clen = Math.hypot(cx, cy);
        return clen > 1e-6 && (((cx * fx + cy * fy) / clen) >= cosLimit);
    }

    public boolean isPortalVisible(PortalAperture p, ObserverPose obs) {
        if (!p.isOpen()) return false;
        double dx = 0.5 * (p.ax() + p.bx()) - obs.x();
        double dy = 0.5 * (p.ay() + p.by()) - obs.y();
        double dist = Math.hypot(dx, dy);
        if (dist > obs.maxViewDist()) return false;
        if (dist <= 4.0) return true;
        double dot = (dx * Math.cos(obs.headingRad()) + dy * Math.sin(obs.headingRad())) / dist;
        return dot >= Math.cos(0.55 * obs.fovRad());
    }

    public double scoreSector(SectorRecord sec, ObserverPose obs, boolean portalReachable) {
        if (sec.levelIndex != obs.currentLevel()) {
            return sec.state == SectorState.PINNED ? 10.0 : 0.01;
        }
        double dNow = sec.bounds.distanceTo(obs.x(), obs.y());
        double dFut = sec.bounds.distanceTo(obs.x() + obs.vx() * obs.lookaheadSec(), obs.y() + obs.vy() * obs.lookaheadSec());
        double scale = Math.max(obs.maxViewDist(), 10.0);
        double prox = Math.exp(-dNow / (0.45 * scale));
        double pred = Math.exp(-dFut / (0.35 * scale));
        double cx = sec.bounds.centerX() - obs.x();
        double cy = sec.bounds.centerY() - obs.y();
        double clen = Math.hypot(cx, cy);
        double heading = clen > 1e-6
            ? 0.5 + 0.5 * ((cx * Math.cos(obs.headingRad()) + cy * Math.sin(obs.headingRad())) / clen)
            : 0.5;
        return (0.45 * prox + 0.40 * pred + 0.15 * heading)
            * (portalReachable ? 1.35 : 1.0)
            * (sec.state == SectorState.PINNED ? 2.0 : 1.0)
            * 100.0;
    }

    public StreamPlan step(ObserverPose obs, int maxLoadsPerTick) {
        StreamPlan plan = new StreamPlan();
        List<SectorRecord> candidates = new ArrayList<>();

        for (SectorRecord sec : sectors) {
            boolean portalOk = false;
            for (PortalAperture p : portals) {
                if ((p.toSector() == sec.sectorId || p.fromSector() == sec.sectorId) && isPortalVisible(p, obs)) {
                    portalOk = true;
                    break;
                }
            }
            boolean vis = sec.levelIndex == obs.currentLevel() && (isInFrustum(sec.bounds, obs) || portalOk);
            sec.visibleNow = vis;
            if (vis) {
                plan.visibleCount++;
                sec.lastTouchTick = obs.tick();
                if (sec.bounds.distanceTo(obs.x(), obs.y()) <= 24.0) {
                    sec.discovered = true;
                }
            }
            if (sec.discovered) plan.discoveredCount++;
            sec.priorityScore = scoreSector(sec, obs, portalOk);
            if (sec.state == SectorState.UNLOADED && sec.priorityScore >= 38.0) {
                candidates.add(sec);
            }
        }

        candidates.sort(Comparator.comparingDouble((SectorRecord s) -> s.priorityScore).reversed());
        int cap = maxLoadsPerTick > 0 ? maxLoadsPerTick : 2;

        for (SectorRecord target : candidates) {
            if (plan.loadIds.size() >= cap) break;
            while (residentBytes + target.footprintBytes > budgetBytes) {
                SectorRecord victim = null;
                for (SectorRecord cand : sectors) {
                    if (cand.state != SectorState.RESIDENT || cand.visibleNow) continue;
                    if (victim == null ||
                        cand.lastTouchTick < victim.lastTouchTick ||
                        (cand.lastTouchTick == victim.lastTouchTick && cand.priorityScore < victim.priorityScore)) {
                        victim = cand;
                    }
                }
                if (victim == null) break;
                victim.state = SectorState.UNLOADED;
                residentBytes = Math.max(0L, residentBytes - victim.footprintBytes);
                evictionEvents++;
                plan.evictIds.add(victim.sectorId);
            }
            if (residentBytes + target.footprintBytes <= budgetBytes) {
                target.state = SectorState.RESIDENT;
                target.lastTouchTick = obs.tick();
                residentBytes += target.footprintBytes;
                plan.loadIds.add(target.sectorId);
            }
        }

        plan.projectedBytes = residentBytes;
        return plan;
    }

    public long getResidentBytes() { return residentBytes; }
    public long getEvictionEvents() { return evictionEvents; }
}
