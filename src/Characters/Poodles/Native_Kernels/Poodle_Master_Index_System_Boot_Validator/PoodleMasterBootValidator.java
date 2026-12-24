// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.boot;

public final class PoodleMasterBootValidator {
    public record BootProbe(
        int logicalCpuCount, int browserRamMb, int startingLevelId, int localHour24,
        double hudBottomPx, double canvasTopPx,
        boolean biosVirtualizationEnabled, boolean disambiguationZeroFallback
    ) {}

    public record BootVerdict(
        boolean bootReady, boolean nightModeWellnessActive, boolean hudAboveCanvasValid,
        boolean startingLevelValid, int allocatedArenaPages64k, int errorCode
    ) {}

    private PoodleMasterBootValidator() {}

    public static boolean isNightWellnessHour(int hour24) {
        int h = Math.floorMod(hour24, 24);
        return h >= 16 || h <= 3;
    }

    public static BootVerdict validate(BootProbe p) {
        boolean night = isNightWellnessHour(p.localHour24);
        boolean hudOk = p.hudBottomPx <= p.canvasTopPx + 1e-9;
        boolean lvlOk = p.startingLevelId == 0;
        int pages = Math.max(256, Math.min(4096, p.browserRamMb));
        int err = 0;
        if (p.logicalCpuCount < 1 || !p.biosVirtualizationEnabled) err |= 1 << 0;
        if (!hudOk) err |= 1 << 1;
        if (!lvlOk) err |= 1 << 2;
        if (!p.disambiguationZeroFallback) err |= 1 << 3;
        return new BootVerdict(err == 0, night, hudOk, lvlOk, pages, err);
    }
}
