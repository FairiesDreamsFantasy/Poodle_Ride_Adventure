// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Binary State Codec, CRC32C, FNV-1a & Rollback Ring Kernel (C# 12)

using System;
using System.Buffers.Binary;

namespace PoodleRideAdventure.System.Engine.NativeKernels.StateCodecAndChecksums
{
    public readonly record struct StateSnapshot(
        ulong Tick, int AreaId, int PoodleId, int RiderId, int GaitMode,
        double XFt, double YFt, double ZFt, uint Flags, uint ChecksumCrc32c = 0);

    public static class StateCodec
    {
        public const uint Magic = 0x32415250u;
        public const uint SchemaVersion = 2u;

        public static uint Crc32c(ReadOnlySpan<byte> data)
        {
            uint crc = 0xFFFFFFFFu;
            foreach (byte b in data)
            {
                crc ^= b;
                for (int i = 0; i < 8; i++) crc = (crc >> 1) ^ ((crc & 1u) != 0 ? 0x82F63B78u : 0u);
            }
            return ~crc;
        }

        public static ulong Fnv1a64(ReadOnlySpan<byte> data)
        {
            ulong h = 14695981039346656037UL;
            foreach (byte b in data) { h ^= b; h *= 1099511628211UL; }
            return h;
        }

        public static ulong ZigZagEncode(long v) => (ulong)((v << 1) ^ (v >> 63));
        public static long ZigZagDecode(ulong u) => (long)(u >> 1) ^ -(long)(u & 1UL);

        public static byte[] EncodeSnapshot(StateSnapshot s)
        {
            byte[] buf = new byte[64];
            BinaryPrimitives.WriteUInt32LittleEndian(buf.AsSpan(0, 4), Magic);
            BinaryPrimitives.WriteUInt32LittleEndian(buf.AsSpan(4, 4), SchemaVersion);
            BinaryPrimitives.WriteUInt64LittleEndian(buf.AsSpan(8, 8), s.Tick);
            BinaryPrimitives.WriteInt32LittleEndian(buf.AsSpan(16, 4), s.AreaId);
            BinaryPrimitives.WriteInt32LittleEndian(buf.AsSpan(20, 4), s.PoodleId);
            BinaryPrimitives.WriteInt32LittleEndian(buf.AsSpan(24, 4), s.RiderId);
            BinaryPrimitives.WriteInt32LittleEndian(buf.AsSpan(28, 4), s.GaitMode);
            BinaryPrimitives.WriteDoubleLittleEndian(buf.AsSpan(32, 8), s.XFt);
            BinaryPrimitives.WriteDoubleLittleEndian(buf.AsSpan(40, 8), s.YFt);
            BinaryPrimitives.WriteDoubleLittleEndian(buf.AsSpan(48, 8), s.ZFt);
            BinaryPrimitives.WriteUInt32LittleEndian(buf.AsSpan(56, 4), s.Flags);
            BinaryPrimitives.WriteUInt32LittleEndian(buf.AsSpan(60, 4), Crc32c(buf.AsSpan(0, 60)));
            return buf;
        }

        public static StateSnapshot? DecodeSnapshot(ReadOnlySpan<byte> buf)
        {
            if (buf.Length < 64) return null;
            if (BinaryPrimitives.ReadUInt32LittleEndian(buf.Slice(0, 4)) != Magic) return null;
            if (BinaryPrimitives.ReadUInt32LittleEndian(buf.Slice(4, 4)) != SchemaVersion) return null;
            uint stored = BinaryPrimitives.ReadUInt32LittleEndian(buf.Slice(60, 4));
            if (stored != Crc32c(buf.Slice(0, 60))) return null;
            return new StateSnapshot(
                BinaryPrimitives.ReadUInt64LittleEndian(buf.Slice(8, 8)),
                BinaryPrimitives.ReadInt32LittleEndian(buf.Slice(16, 4)),
                BinaryPrimitives.ReadInt32LittleEndian(buf.Slice(20, 4)),
                BinaryPrimitives.ReadInt32LittleEndian(buf.Slice(24, 4)),
                BinaryPrimitives.ReadInt32LittleEndian(buf.Slice(28, 4)),
                BinaryPrimitives.ReadDoubleLittleEndian(buf.Slice(32, 8)),
                BinaryPrimitives.ReadDoubleLittleEndian(buf.Slice(40, 8)),
                BinaryPrimitives.ReadDoubleLittleEndian(buf.Slice(48, 8)),
                BinaryPrimitives.ReadUInt32LittleEndian(buf.Slice(56, 4)),
                stored);
        }
    }
}
