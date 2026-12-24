// SPDX-License-Identifier: GPL-3.0-or-later
using System;
using System.Buffers.Binary;

namespace PoodleRideAdventure.System.Engine.SaveMigration
{
    public enum SavePoodleId : uint
    {
        Abigay = 0,
        AnninneAmelia = 1,
        Dymond = 2,
        Abigail = 3,
        ClassicWhiteA = 4,
        ClassicWhiteAA = 5,
        OlgaOlivia = 6
    }

    public enum BarkRoute : byte
    {
        BowCrafted = 0,
        ClassicA = 1,
        ClassicAA = 2,
        BabylonianIsolated = 3
    }

    public enum StorybookTheme : byte
    {
        White = 0,
        Cream = 1,
        Night = 2
    }

    public readonly record struct SaveEnvelopeV1(
        uint Magic,
        uint Version,
        uint Revision,
        uint RiderId,
        uint PoodleId,
        uint AreaId,
        int Coins,
        double PosX,
        double PosY,
        double FacingDeg,
        bool PreferClassicBark,
        uint Crc32C
    );

    public readonly record struct SaveEnvelopeV3(
        uint Magic,
        uint Version,
        uint Revision,
        uint RiderId,
        uint PoodleId,
        uint PreStorybookPoodleId,
        uint AreaId,
        int Coins,
        double PosX,
        double PosY,
        double FacingDeg,
        BarkRoute BarkRoute,
        bool PreferClassicBark,
        StorybookTheme Theme,
        bool AutoNightWellness,
        bool TouchDeckExpanded,
        bool HasSavedReturnPoodle,
        ulong UnlockedAreasMask,
        uint Crc32C
    );

    public readonly record struct PingPongChoice(
        int ActiveSlot,
        int NextWriteSlot,
        uint ChosenRevision,
        bool SlotAValid,
        bool SlotBValid
    );

    public static class SaveSlotMigrationKernel
    {
        public const uint SaveMagic = 0x53415250u;
        public const uint SchemaV1 = 1u;
        public const uint SchemaV3 = 3u;
        public const ulong Level0Bit = 1ul;

        public static uint ComputeCrc32C(ReadOnlySpan<byte> data)
        {
            uint crc = 0xFFFFFFFFu;
            for (int i = 0; i < data.Length; i++)
            {
                crc ^= data[i];
                for (int bit = 0; bit < 8; bit++)
                {
                    uint mask = (crc & 1u) != 0u ? 0xFFFFFFFFu : 0u;
                    crc = (crc >> 1) ^ (0x82F63B78u & mask);
                }
            }
            return ~crc;
        }

        public static bool IsValidPoodleId(uint poodleId) =>
            poodleId <= (uint)SavePoodleId.OlgaOlivia;

        public static BarkRoute ResolveBarkRoute(uint poodleId, bool preferClassic) =>
            (SavePoodleId)poodleId switch
            {
                SavePoodleId.Abigay or SavePoodleId.AnninneAmelia or SavePoodleId.Dymond or SavePoodleId.Abigail =>
                    preferClassic ? BarkRoute.ClassicA : BarkRoute.BowCrafted,
                SavePoodleId.ClassicWhiteA => BarkRoute.ClassicA,
                SavePoodleId.ClassicWhiteAA => BarkRoute.ClassicAA,
                SavePoodleId.OlgaOlivia => BarkRoute.BabylonianIsolated,
                _ => BarkRoute.ClassicA
            };

        public static double NormalizeDegrees(double deg)
        {
            if (!double.IsFinite(deg)) return 0.0;
            double wrapped = deg % 360.0;
            return wrapped < 0.0 ? wrapped + 360.0 : wrapped;
        }

        public static uint ComputeV3Crc(in SaveEnvelopeV3 e)
        {
            Span<byte> buf = stackalloc byte[70];
            int o = 0;
            BinaryPrimitives.WriteUInt32LittleEndian(buf.Slice(o, 4), e.Magic); o += 4;
            BinaryPrimitives.WriteUInt32LittleEndian(buf.Slice(o, 4), e.Version); o += 4;
            BinaryPrimitives.WriteUInt32LittleEndian(buf.Slice(o, 4), e.Revision); o += 4;
            BinaryPrimitives.WriteUInt32LittleEndian(buf.Slice(o, 4), e.RiderId); o += 4;
            BinaryPrimitives.WriteUInt32LittleEndian(buf.Slice(o, 4), e.PoodleId); o += 4;
            BinaryPrimitives.WriteUInt32LittleEndian(buf.Slice(o, 4), e.PreStorybookPoodleId); o += 4;
            BinaryPrimitives.WriteUInt32LittleEndian(buf.Slice(o, 4), e.AreaId); o += 4;
            BinaryPrimitives.WriteInt32LittleEndian(buf.Slice(o, 4), e.Coins); o += 4;
            BinaryPrimitives.WriteInt64LittleEndian(buf.Slice(o, 8), BitConverter.DoubleToInt64Bits(e.PosX)); o += 8;
            BinaryPrimitives.WriteInt64LittleEndian(buf.Slice(o, 8), BitConverter.DoubleToInt64Bits(e.PosY)); o += 8;
            BinaryPrimitives.WriteInt64LittleEndian(buf.Slice(o, 8), BitConverter.DoubleToInt64Bits(e.FacingDeg)); o += 8;
            buf[o++] = (byte)e.BarkRoute;
            buf[o++] = (byte)(e.PreferClassicBark ? 1 : 0);
            buf[o++] = (byte)e.Theme;
            buf[o++] = (byte)(e.AutoNightWellness ? 1 : 0);
            buf[o++] = (byte)(e.TouchDeckExpanded ? 1 : 0);
            buf[o++] = (byte)(e.HasSavedReturnPoodle ? 1 : 0);
            BinaryPrimitives.WriteUInt64LittleEndian(buf.Slice(o, 8), e.UnlockedAreasMask); o += 8;
            return ComputeCrc32C(buf.Slice(0, o));
        }

        public static SaveEnvelopeV3? MigrateV1ToV3(in SaveEnvelopeV1 src)
        {
            if (src.Magic != SaveMagic || src.Version != SchemaV1 || !IsValidPoodleId(src.PoodleId))
            {
                return null;
            }
            ulong mask = Level0Bit | (src.AreaId < 64u ? (1ul << (int)src.AreaId) : 0ul);
            var draft = new SaveEnvelopeV3(
                Magic: SaveMagic,
                Version: SchemaV3,
                Revision: src.Revision,
                RiderId: src.RiderId,
                PoodleId: src.PoodleId,
                PreStorybookPoodleId: src.PoodleId,
                AreaId: src.AreaId,
                Coins: Math.Max(0, src.Coins),
                PosX: double.IsFinite(src.PosX) ? src.PosX : 0.0,
                PosY: double.IsFinite(src.PosY) ? src.PosY : 0.0,
                FacingDeg: NormalizeDegrees(src.FacingDeg),
                BarkRoute: ResolveBarkRoute(src.PoodleId, src.PreferClassicBark),
                PreferClassicBark: src.PreferClassicBark,
                Theme: StorybookTheme.Cream,
                AutoNightWellness: true,
                TouchDeckExpanded: false,
                HasSavedReturnPoodle: false,
                UnlockedAreasMask: mask,
                Crc32C: 0u
            );
            return draft with { Crc32C = ComputeV3Crc(draft) };
        }

        public static PingPongChoice SelectPingPongSlot(in SaveEnvelopeV3 slotA, in SaveEnvelopeV3 slotB)
        {
            bool aOk = slotA.Magic == SaveMagic && slotA.Version == SchemaV3
                && IsValidPoodleId(slotA.PoodleId) && ComputeV3Crc(slotA) == slotA.Crc32C;
            bool bOk = slotB.Magic == SaveMagic && slotB.Version == SchemaV3
                && IsValidPoodleId(slotB.PoodleId) && ComputeV3Crc(slotB) == slotB.Crc32C;

            if (aOk && bOk)
            {
                return slotB.Revision > slotA.Revision
                    ? new PingPongChoice(1, 0, slotB.Revision, true, true)
                    : new PingPongChoice(0, 1, slotA.Revision, true, true);
            }
            if (aOk) return new PingPongChoice(0, 1, slotA.Revision, true, false);
            if (bOk) return new PingPongChoice(1, 0, slotB.Revision, false, true);
            return new PingPongChoice(-1, 0, 0u, false, false);
        }
    }
}
