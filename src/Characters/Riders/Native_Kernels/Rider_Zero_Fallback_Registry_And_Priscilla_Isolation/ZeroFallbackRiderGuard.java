// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.riders.guard;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

public final class ZeroFallbackRiderGuard {
    public enum ResolvedRiderKey {
        UNKNOWN(-1),
        FAIRY_RIDER(0),
        MARY(1),
        EDWARD(2),
        GEORGE_BLAKE(3),
        ANGELA_BLAKE(4),
        SEAN_WHITE(5),
        SHANNON_WHITE(6),
        FEMMY(7),
        PHILIP_UNCATEGORIZED(8),
        PRISCILLA_QUARANTINED(99);

        private final int code;
        ResolvedRiderKey(int code) { this.code = code; }
        public int code() { return code; }
    }

    public record RiderGuardVerdict(
        ResolvedRiderKey key,
        long fnv1aHash,
        boolean isSelectable,
        boolean isBabylonFree,
        boolean isUncategorizedPreserved,
        boolean isBabylonianQuarantined,
        boolean allowPrimaryPov,
        boolean allowPrimaryMount
    ) {}

    private ZeroFallbackRiderGuard() {}

    public static long computeFnv1aLower(String input) {
        long h = 0xCBF29CE484222325L;
        if (input == null) return h;
        byte[] bytes = input.toLowerCase(Locale.ROOT).getBytes(StandardCharsets.UTF_8);
        for (byte b : bytes) {
            h ^= (b & 0xFFL);
            h *= 0x100000001B3L;
        }
        return h;
    }

    public static RiderGuardVerdict disambiguate(String nameOrId) {
        long hash = computeFnv1aLower(nameOrId);
        if (nameOrId == null) {
            return new RiderGuardVerdict(ResolvedRiderKey.UNKNOWN, hash, false, false, false, false, false, false);
        }
        String norm = nameOrId.trim().toLowerCase(Locale.ROOT);
        ResolvedRiderKey key = switch (norm) {
            case "fairy-rider", "fairy_rider", "fairy rider" -> ResolvedRiderKey.FAIRY_RIDER;
            case "mary" -> ResolvedRiderKey.MARY;
            case "edward" -> ResolvedRiderKey.EDWARD;
            case "george", "george_blake", "george blake" -> ResolvedRiderKey.GEORGE_BLAKE;
            case "angela", "angela_blake", "angela blake" -> ResolvedRiderKey.ANGELA_BLAKE;
            case "sean", "sean_white", "sean white" -> ResolvedRiderKey.SEAN_WHITE;
            case "shannon", "shannon_white", "shannon white" -> ResolvedRiderKey.SHANNON_WHITE;
            case "femmy" -> ResolvedRiderKey.FEMMY;
            case "philip" -> ResolvedRiderKey.PHILIP_UNCATEGORIZED;
            case "priscilla" -> ResolvedRiderKey.PRISCILLA_QUARANTINED;
            default -> ResolvedRiderKey.UNKNOWN;
        };

        if (key == ResolvedRiderKey.PHILIP_UNCATEGORIZED) {
            return new RiderGuardVerdict(key, hash, true, false, true, false, true, true);
        }
        if (key == ResolvedRiderKey.PRISCILLA_QUARANTINED) {
            return new RiderGuardVerdict(key, hash, false, false, false, true, false, false);
        }
        if (key.code() >= 0 && key.code() <= 7) {
            return new RiderGuardVerdict(key, hash, true, true, false, false, true, true);
        }
        return new RiderGuardVerdict(ResolvedRiderKey.UNKNOWN, hash, false, false, false, false, false, false);
    }

    public static boolean verifyIsolation(RiderGuardVerdict v) {
        if (v.key() == ResolvedRiderKey.PRISCILLA_QUARANTINED) {
            return v.isBabylonianQuarantined() && !v.isBabylonFree() && !v.allowPrimaryPov() && !v.allowPrimaryMount();
        }
        if (v.key() == ResolvedRiderKey.PHILIP_UNCATEGORIZED) {
            return v.isUncategorizedPreserved() && !v.isBabylonFree() && !v.isBabylonianQuarantined();
        }
        if (v.key().code() >= 0 && v.key().code() <= 7) {
            return v.isBabylonFree() && !v.isBabylonianQuarantined();
        }
        return v.key() == ResolvedRiderKey.UNKNOWN && !v.isSelectable();
    }
}
