// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — System Defaults & Zero-Fallback Registry AI (Java)

package com.poodlerideadventure.systemai.zerofallbackregistry;

import java.util.Optional;

public final class PraAiRegZeroFallback {

    private PraAiRegZeroFallback() {}

    public enum CharacterId {
        NONE(0), ABIGAY(1), ANNINNE_AMELIA(2), DYMOND(3), ABIGAIL(4),
        CLASSIC_WHITE_A(5), CLASSIC_WHITE_AA(6), OLGA_OLIVIA(7), PRISCILLA(8);
        public final int code;
        CharacterId(int code) { this.code = code; }
    }

    public enum Lineage {
        CRAFTED_PRIMARY(1), CRAFTED_ALLY(2), CLASSIC_WHITE(3), BABYLONIAN(4);
        public final int code;
        Lineage(int code) { this.code = code; }
    }

    public enum BarkPreference { DEFAULT_BOW, CLASSIC }
    public enum BarkRoute { INVALID, BOW, CLASSIC_A, CLASSIC_AA, BABYLONIAN }
    public enum NoseStandard {
        WARM_DRY(1), COLD_WET(2), NONE(3);
        public final int code;
        NoseStandard(int code) { this.code = code; }
    }

    public record CharacterProfile(
        CharacterId charId,
        Lineage lineage,
        NoseStandard noseStandard,
        double mainYipGain,
        double pettingGain,
        double gallopStepMs,
        double echoDelay1Ms,
        double echoDelay2Ms,
        double bowPitchScale,
        double tailAngleDeg,
        boolean headLockedToPoodle,
        boolean usesCraftedJump,
        boolean usesElegantGallop,
        boolean uses16UnitStep,
        boolean isBabylonian,
        boolean allowsBowBark,
        BarkRoute classicBarkRoute
    ) {}

    public record BarkResolution(
        boolean ok,
        BarkRoute route,
        double pitchScale,
        double echoDelay1Ms,
        double echoDelay2Ms,
        boolean babylonianIsolated
    ) {}

    public record AuditReport(
        boolean allInvariantsValid,
        int craftedCount,
        int classicCount,
        int babylonianCount,
        long scientificChecksum
    ) {}

    private static long fnvMix(long h, long v) {
        return (h ^ v) * 1099511628211L;
    }

    public static Optional<CharacterProfile> lookupProfile(CharacterId id) {
        if (id == null) return Optional.empty();
        return switch (id) {
            case ABIGAY -> Optional.of(new CharacterProfile(
                id, Lineage.CRAFTED_PRIMARY, NoseStandard.WARM_DRY,
                0.5125, 1.040, 400.0, 150.0, 300.0, 1.000, 38.0,
                true, true, true, true, false, true, BarkRoute.CLASSIC_A));
            case ANNINNE_AMELIA -> Optional.of(new CharacterProfile(
                id, Lineage.CRAFTED_PRIMARY, NoseStandard.WARM_DRY,
                0.5000, 1.040, 400.0, 120.0, 250.0, 1.065, 45.0,
                true, true, true, true, false, true, BarkRoute.CLASSIC_A));
            case DYMOND -> Optional.of(new CharacterProfile(
                id, Lineage.CRAFTED_PRIMARY, NoseStandard.WARM_DRY,
                0.5000, 1.040, 400.0, 150.0, 300.0, 0.940, 40.0,
                true, true, true, true, false, true, BarkRoute.CLASSIC_AA));
            case ABIGAIL -> Optional.of(new CharacterProfile(
                id, Lineage.CRAFTED_ALLY, NoseStandard.WARM_DRY,
                0.5000, 1.050, 300.0, 150.0, 300.0, 1.115, 42.0,
                true, true, true, true, false, true, BarkRoute.CLASSIC_A));
            case CLASSIC_WHITE_A -> Optional.of(new CharacterProfile(
                id, Lineage.CLASSIC_WHITE, NoseStandard.WARM_DRY,
                0.5000, 1.000, 400.0, 150.0, 300.0, 1.000, 35.0,
                true, true, true, true, false, false, BarkRoute.CLASSIC_A));
            case CLASSIC_WHITE_AA -> Optional.of(new CharacterProfile(
                id, Lineage.CLASSIC_WHITE, NoseStandard.WARM_DRY,
                0.5000, 1.000, 300.0, 150.0, 300.0, 1.000, 35.0,
                true, true, true, true, false, false, BarkRoute.CLASSIC_AA));
            case OLGA_OLIVIA -> Optional.of(new CharacterProfile(
                id, Lineage.BABYLONIAN, NoseStandard.COLD_WET,
                0.0, 0.720, 0.0, 0.0, 0.0, 0.0, 0.0,
                false, false, false, false, true, false, BarkRoute.BABYLONIAN));
            case PRISCILLA -> Optional.of(new CharacterProfile(
                id, Lineage.BABYLONIAN, NoseStandard.NONE,
                0.0, 0.650, 0.0, 0.0, 0.0, 0.0, 0.0,
                false, false, false, false, true, false, BarkRoute.BABYLONIAN));
            case NONE -> Optional.empty();
        };
    }

    public static BarkResolution resolveBarkRoute(CharacterId id, BarkPreference pref) {
        Optional<CharacterProfile> opt = lookupProfile(id);
        if (opt.isEmpty()) {
            return new BarkResolution(false, BarkRoute.INVALID, 0.0, 0.0, 0.0, false);
        }
        CharacterProfile p = opt.get();
        if (p.isBabylonian()) {
            return new BarkResolution(true, BarkRoute.BABYLONIAN, 0.0, 0.0, 0.0, true);
        }
        if (p.lineage() == Lineage.CLASSIC_WHITE) {
            return new BarkResolution(true, p.classicBarkRoute(), p.bowPitchScale(), p.echoDelay1Ms(), p.echoDelay2Ms(), false);
        }
        BarkRoute route = (pref == BarkPreference.CLASSIC) ? p.classicBarkRoute() : BarkRoute.BOW;
        return new BarkResolution(true, route, p.bowPitchScale(), p.echoDelay1Ms(), p.echoDelay2Ms(), false);
    }

    public static boolean canUseCraftedJump(CharacterId id) {
        return lookupProfile(id).map(p -> p.usesCraftedJump() && !p.isBabylonian()).orElse(false);
    }

    public static boolean validateSkyRampWidth(double widthFeet) {
        return Math.abs(widthFeet - 19.5) <= 1e-6;
    }

    public static boolean validateAbigayYipGain(double gain) {
        return Math.abs(gain - 0.5125) <= 1e-6;
    }

    public static long profileChecksum(CharacterProfile p) {
        long h = -3750763034362895579L;
        h = fnvMix(h, p.charId().code);
        h = fnvMix(h, p.lineage().code);
        h = fnvMix(h, p.noseStandard().code);
        h = fnvMix(h, Double.doubleToRawLongBits(p.mainYipGain()));
        h = fnvMix(h, Double.doubleToRawLongBits(p.pettingGain()));
        h = fnvMix(h, Double.doubleToRawLongBits(p.gallopStepMs()));
        h = fnvMix(h, Double.doubleToRawLongBits(p.echoDelay1Ms()));
        h = fnvMix(h, Double.doubleToRawLongBits(p.echoDelay2Ms()));
        h = fnvMix(h, Double.doubleToRawLongBits(p.bowPitchScale()));
        h = fnvMix(h, Double.doubleToRawLongBits(p.tailAngleDeg()));
        h = fnvMix(h, p.usesCraftedJump() ? 1L : 0L);
        h = fnvMix(h, p.isBabylonian() ? 1L : 0L);
        return h;
    }

    public static AuditReport auditAllCharacters() {
        CharacterId[] roster = {
            CharacterId.ABIGAY, CharacterId.ANNINNE_AMELIA, CharacterId.DYMOND, CharacterId.ABIGAIL,
            CharacterId.CLASSIC_WHITE_A, CharacterId.CLASSIC_WHITE_AA, CharacterId.OLGA_OLIVIA, CharacterId.PRISCILLA
        };
        boolean valid = true;
        int crafted = 0, classic = 0, babylonian = 0;
        long h = -3750763034362895579L;
        for (CharacterId id : roster) {
            Optional<CharacterProfile> opt = lookupProfile(id);
            if (opt.isEmpty()) { valid = false; continue; }
            CharacterProfile p = opt.get();
            h = fnvMix(h, profileChecksum(p));
            if (p.lineage() == Lineage.CRAFTED_PRIMARY || p.lineage() == Lineage.CRAFTED_ALLY) {
                crafted++;
                if (p.noseStandard() != NoseStandard.WARM_DRY || !p.headLockedToPoodle() || !p.allowsBowBark())
                    valid = false;
            } else if (p.lineage() == Lineage.CLASSIC_WHITE) {
                classic++;
                BarkResolution br = resolveBarkRoute(id, BarkPreference.DEFAULT_BOW);
                if (p.allowsBowBark() || br.route() == BarkRoute.BOW) valid = false;
            } else if (p.lineage() == Lineage.BABYLONIAN) {
                babylonian++;
                if (p.usesCraftedJump() || p.usesElegantGallop() || p.uses16UnitStep() || p.allowsBowBark())
                    valid = false;
            }
        }
        if (lookupProfile(CharacterId.NONE).isPresent()) valid = false;
        return new AuditReport(valid, crafted, classic, babylonian, h);
    }
}
