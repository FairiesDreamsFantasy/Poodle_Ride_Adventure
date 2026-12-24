// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.ai.accessibility;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public final class AccessibilityAriaTts {
    public static final int MAX_QUEUE = 32;
    public static final double IPADOS_MIN_STAGGER_MS = 180.0;
    public static final double MIN_TOUCH_TARGET_PX = 44.0;

    public enum Politeness { POLITE, ASSERTIVE, EMERGENCY }
    public enum CompassSector { N, NE, E, SE, S, SW, W, NW }

    public record Utterance(
        long semanticHash,
        int categoryId,
        Politeness politeness,
        double queuedAtMs,
        double estimatedDurationMs,
        int charCount
    ) {}

    public record ContrastAudit(
        double ratio,
        boolean passesAaNormal,
        boolean passesAaLarge,
        boolean passesAaaNormal
    ) {}

    public static final class AriaScheduler {
        private final List<Utterance> queue = new ArrayList<>(MAX_QUEUE);
        private final Map<Long, Double> recentSpoken = new HashMap<>();
        private final double cooldownMs;
        private final double minStaggerMs;
        private double nextAllowedMs;
        private int suppressedDuplicates;

        public AriaScheduler(double dedupCooldownMs, double minStaggerMs) {
            this.cooldownMs = Double.isFinite(dedupCooldownMs) && dedupCooldownMs >= 0.0 ? dedupCooldownMs : 1800.0;
            this.minStaggerMs = Double.isFinite(minStaggerMs) && minStaggerMs >= IPADOS_MIN_STAGGER_MS
                ? minStaggerMs : IPADOS_MIN_STAGGER_MS;
        }

        private boolean isDuplicate(long hash, double nowMs) {
            Double prev = recentSpoken.get(hash);
            if (prev != null && (nowMs - prev) < cooldownMs) return true;
            for (Utterance u : queue) if (u.semanticHash() == hash) return true;
            return false;
        }

        public boolean enqueue(long hash, int catId, Politeness p, double nowMs, double estMs, int chars) {
            if (!Double.isFinite(nowMs)) return false;
            if (p != Politeness.EMERGENCY && isDuplicate(hash, nowMs)) {
                suppressedDuplicates++;
                return false;
            }
            if (p == Politeness.EMERGENCY) queue.clear();
            if (queue.size() >= MAX_QUEUE) {
                int drop = 0;
                for (int i = 1; i < queue.size(); i++) {
                    if (queue.get(i).politeness().ordinal() < queue.get(drop).politeness().ordinal()) drop = i;
                }
                if (queue.get(drop).politeness().ordinal() > p.ordinal()) return false;
                queue.remove(drop);
            }
            double safeEst = Double.isFinite(estMs) && estMs > 50.0 ? estMs : 450.0;
            Utterance item = new Utterance(hash, catId, p, nowMs, safeEst, chars);
            int pos = queue.size();
            while (pos > 0 && queue.get(pos - 1).politeness().ordinal() < p.ordinal()) pos--;
            queue.add(pos, item);
            return true;
        }

        public Utterance pollNext(double nowMs) {
            if (queue.isEmpty() || !Double.isFinite(nowMs)) return null;
            if (queue.get(0).politeness() != Politeness.EMERGENCY && nowMs < nextAllowedMs) return null;
            Utterance next = queue.remove(0);
            recentSpoken.put(next.semanticHash(), nowMs);
            nextAllowedMs = nowMs + minStaggerMs;
            return next;
        }

        public int suppressedDuplicates() { return suppressedDuplicates; }
        public void cancelAll() { queue.clear(); }
    }

    public static final class CompassHysteresis {
        private final double hysteresisDeg;
        private CompassSector current = CompassSector.N;
        private boolean initialized;

        public CompassHysteresis(double hysteresisDeg) {
            this.hysteresisDeg = Math.max(0.0, Math.min(15.0, Double.isFinite(hysteresisDeg) ? hysteresisDeg : 4.0));
        }

        public CompassSector update(double headingDeg) {
            if (!Double.isFinite(headingDeg)) return null;
            double deg = headingDeg % 360.0;
            if (deg < 0.0) deg += 360.0;
            CompassSector raw = CompassSector.values()[((int) Math.floor((deg + 22.5) / 45.0)) & 7];
            if (!initialized) {
                current = raw;
                initialized = true;
                return current;
            }
            double center = current.ordinal() * 45.0;
            double delta = ((deg - center + 540.0) % 360.0) - 180.0;
            if (delta < -180.0) delta += 360.0;
            if (Math.abs(delta) <= 22.5 + hysteresisDeg) return null;
            if (raw != current) {
                current = raw;
                return current;
            }
            return null;
        }
    }

    private AccessibilityAriaTts() {}

    public static long fnv1a64(byte[] bytes) {
        long h = 0xcbf29ce484222325L;
        for (byte b : bytes) {
            h ^= (b & 0xFFL);
            h *= 0x100000001b3L;
        }
        return h;
    }

    public static double estimateSpeechMs(int chars, int commas, int stops, double rate) {
        double r = Double.isFinite(rate) && rate >= 0.4 && rate <= 3.0 ? rate : 1.0;
        double total = (chars * 62.0) / r + (commas * 160.0 + stops * 320.0) / Math.sqrt(r);
        return Math.max(IPADOS_MIN_STAGGER_MS, total);
    }

    private static double srgbLinear(int c) {
        double s = Math.max(0, Math.min(255, c)) / 255.0;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    }

    public static ContrastAudit auditContrast(int br, int bg, int bb, int fr, int fg, int fb) {
        double l1 = 0.2126 * srgbLinear(br) + 0.7152 * srgbLinear(bg) + 0.0722 * srgbLinear(bb);
        double l2 = 0.2126 * srgbLinear(fr) + 0.7152 * srgbLinear(fg) + 0.0722 * srgbLinear(fb);
        double ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        return new ContrastAudit(ratio, ratio >= 4.5, ratio >= 3.0, ratio >= 7.0);
    }

    public static boolean touchTargetAccessible(double w, double h) {
        return Double.isFinite(w) && Double.isFinite(h) && w >= MIN_TOUCH_TARGET_PX && h >= MIN_TOUCH_TARGET_PX;
    }
}
