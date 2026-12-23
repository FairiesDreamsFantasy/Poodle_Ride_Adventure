// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.savemigration;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;

public final class SaveSlotMigration {
    public static final int SAVE_MAGIC = 0x53415250;
    public static final int SCHEMA_V1 = 1;
    public static final int SCHEMA_V3 = 3;
    public static final long LEVEL0_UNLOCK_BIT = 1L;

    public static final int BARK_BOW_CRAFTED = 0;
    public static final int BARK_CLASSIC_A = 1;
    public static final int BARK_CLASSIC_AA = 2;
    public static final int BARK_BABYLONIAN_ISOLATED = 3;

    public static final int THEME_WHITE = 0;
    public static final int THEME_CREAM = 1;
    public static final int THEME_NIGHT = 2;

    public record EnvelopeV1(
        int magic,
        int version,
        int revision,
        int riderId,
        int poodleId,
        int areaId,
        int coins,
        double posX,
        double posY,
        double facingDeg,
        boolean preferClassicBark,
        int crc32c
    ) {}

    public record EnvelopeV3(
        int magic,
        int version,
        int revision,
        int riderId,
        int poodleId,
        int preStorybookPoodleId,
        int areaId,
        int coins,
        double posX,
        double posY,
        double facingDeg,
        int barkRoute,
        boolean preferClassicBark,
        int storybookTheme,
        boolean autoNightWellness,
        boolean touchDeckExpanded,
        boolean hasSavedReturnPoodle,
        long unlockedAreasMask,
        int crc32c
    ) {}

    public record PingPongChoice(
        int activeSlot,
        int nextWriteSlot,
        int chosenRevision,
        boolean slotAValid,
        boolean slotBValid
    ) {}

    private SaveSlotMigration() {}

    public static int crc32c(byte[] data) {
        int crc = 0xFFFFFFFF;
        for (byte datum : data) {
            crc ^= (datum & 0xFF);
            for (int bit = 0; bit < 8; bit++) {
                int mask = -(crc & 1);
                crc = (crc >>> 1) ^ (0x82F63B78 & mask);
            }
        }
        return ~crc;
    }

    public static boolean isValidPoodleId(int poodleId) {
        return poodleId >= 0 && poodleId <= 6;
    }

    public static int resolveBarkRoute(int poodleId, boolean preferClassic) {
        if (poodleId >= 0 && poodleId <= 3) {
            return preferClassic ? BARK_CLASSIC_A : BARK_BOW_CRAFTED;
        }
        if (poodleId == 4) return BARK_CLASSIC_A;
        if (poodleId == 5) return BARK_CLASSIC_AA;
        if (poodleId == 6) return BARK_BABYLONIAN_ISOLATED;
        return BARK_CLASSIC_A;
    }

    public static double normalizeDegrees(double deg) {
        if (!Double.isFinite(deg)) return 0.0;
        double r = deg % 360.0;
        return r < 0.0 ? r + 360.0 : r;
    }

    public static int computeV3Crc(EnvelopeV3 e) {
        ByteBuffer buf = ByteBuffer.allocate(70).order(ByteOrder.LITTLE_ENDIAN);
        buf.putInt(e.magic());
        buf.putInt(e.version());
        buf.putInt(e.revision());
        buf.putInt(e.riderId());
        buf.putInt(e.poodleId());
        buf.putInt(e.preStorybookPoodleId());
        buf.putInt(e.areaId());
        buf.putInt(e.coins());
        buf.putDouble(e.posX());
        buf.putDouble(e.posY());
        buf.putDouble(e.facingDeg());
        buf.put((byte) e.barkRoute());
        buf.put((byte) (e.preferClassicBark() ? 1 : 0));
        buf.put((byte) e.storybookTheme());
        buf.put((byte) (e.autoNightWellness() ? 1 : 0));
        buf.put((byte) (e.touchDeckExpanded() ? 1 : 0));
        buf.put((byte) (e.hasSavedReturnPoodle() ? 1 : 0));
        buf.putLong(e.unlockedAreasMask());
        return crc32c(buf.array());
    }

    public static EnvelopeV3 migrateV1ToV3(EnvelopeV1 src) {
        if (src.magic() != SAVE_MAGIC || src.version() != SCHEMA_V1 || !isValidPoodleId(src.poodleId())) {
            return null;
        }
        long mask = LEVEL0_UNLOCK_BIT | (src.areaId() >= 0 && src.areaId() < 64 ? (1L << src.areaId()) : 0L);
        EnvelopeV3 draft = new EnvelopeV3(
            SAVE_MAGIC,
            SCHEMA_V3,
            src.revision(),
            src.riderId(),
            src.poodleId(),
            src.poodleId(),
            src.areaId(),
            Math.max(0, src.coins()),
            Double.isFinite(src.posX()) ? src.posX() : 0.0,
            Double.isFinite(src.posY()) ? src.posY() : 0.0,
            normalizeDegrees(src.facingDeg()),
            resolveBarkRoute(src.poodleId(), src.preferClassicBark()),
            src.preferClassicBark(),
            THEME_CREAM,
            true,
            false,
            false,
            mask,
            0
        );
        return new EnvelopeV3(
            draft.magic(), draft.version(), draft.revision(), draft.riderId(),
            draft.poodleId(), draft.preStorybookPoodleId(), draft.areaId(), draft.coins(),
            draft.posX(), draft.posY(), draft.facingDeg(), draft.barkRoute(),
            draft.preferClassicBark(), draft.storybookTheme(), draft.autoNightWellness(),
            draft.touchDeckExpanded(), draft.hasSavedReturnPoodle(), draft.unlockedAreasMask(),
            computeV3Crc(draft)
        );
    }

    public static PingPongChoice selectPingPongSlot(EnvelopeV3 slotA, EnvelopeV3 slotB) {
        boolean aOk = slotA != null && slotA.magic() == SAVE_MAGIC && slotA.version() == SCHEMA_V3
            && isValidPoodleId(slotA.poodleId()) && computeV3Crc(slotA) == slotA.crc32c();
        boolean bOk = slotB != null && slotB.magic() == SAVE_MAGIC && slotB.version() == SCHEMA_V3
            && isValidPoodleId(slotB.poodleId()) && computeV3Crc(slotB) == slotB.crc32c();

        if (aOk && bOk) {
            if (Integer.compareUnsigned(slotB.revision(), slotA.revision()) > 0) {
                return new PingPongChoice(1, 0, slotB.revision(), true, true);
            }
            return new PingPongChoice(0, 1, slotA.revision(), true, true);
        }
        if (aOk) return new PingPongChoice(0, 1, slotA.revision(), true, false);
        if (bOk) return new PingPongChoice(1, 0, slotB.revision(), false, true);
        return new PingPongChoice(-1, 0, 0, false, false);
    }
}
