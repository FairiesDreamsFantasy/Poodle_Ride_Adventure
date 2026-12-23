// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.Characters.Poodles.Invariants
{
    [Flags]
    public enum CraftFaultFlags : uint
    {
        None = 0u,
        BarkGain = 1u << 0,
        PetGain = 1u << 1,
        GallopTiming = 1u << 2,
        TailAngle = 1u << 3,
        HeadStability = 1u << 4,
        SkyRampDim = 1u << 5,
        HudBelowCanvas = 1u << 6,
        BabylonLeak = 1u << 7
    }

    public readonly record struct CraftTelemetrySnapshot(
        double AbigayBarkGain,
        double CorePetGain,
        double AbigailPetGain,
        double GallopAMs,
        double GallopAaMs,
        double AnninneTailDeg,
        double PoodleY,
        double HeadY,
        double RiderLeanY,
        double SkyRampWidthFt,
        double HudBottomY,
        double CanvasTopY,
        bool BabylonianSharesCraftedAudio
    );

    public sealed class WelfordAccumulator
    {
        public ulong Count { get; private set; }
        public double Mean { get; private set; }
        private double _m2;
        public double MinValue { get; private set; } = double.PositiveInfinity;
        public double MaxValue { get; private set; } = double.NegativeInfinity;

        public void Push(double x)
        {
            if (!double.IsFinite(x)) return;
            Count++;
            double d = x - Mean;
            Mean += d / Count;
            _m2 += d * (x - Mean);
            if (x < MinValue) MinValue = x;
            if (x > MaxValue) MaxValue = x;
        }

        public double StdDev => Count < 2 ? 0.0 : Math.Sqrt(Math.Max(0.0, _m2 / (Count - 1)));
    }

    public sealed class CusumDriftMonitor
    {
        private readonly double _target;
        private readonly double _slack;
        private readonly double _threshold;
        private double _sPos;
        private double _sNeg;
        public ulong Alarms { get; private set; }

        public CusumDriftMonitor(double target, double slack, double threshold)
        {
            _target = target;
            _slack = Math.Abs(slack);
            _threshold = Math.Max(1e-9, Math.Abs(threshold));
        }

        public bool Update(double x)
        {
            if (!double.IsFinite(x)) return true;
            _sPos = Math.Max(0.0, _sPos + (x - _target - _slack));
            _sNeg = Math.Max(0.0, _sNeg + (_target - x - _slack));
            bool tripped = _sPos > _threshold || _sNeg > _threshold;
            if (tripped) Alarms++;
            return tripped;
        }
    }

    public static class TelemetryInvariantsKernel
    {
        public const uint Crc32cPoly = 0x82F63B78u;
        public const double AbigayBarkGain = 0.5125;
        public const double PetGainCore = 1.040;
        public const double PetGainAbigail = 1.050;
        public const double GallopAMs = 400.0;
        public const double GallopAaMs = 300.0;
        public const double AnninneTailDeg = 45.0;
        public const double SkyRampWidthFt = 19.5;

        public static uint Crc32c(ReadOnlySpan<byte> data, uint seed = 0u)
        {
            uint crc = ~seed;
            foreach (byte b in data)
            {
                crc ^= b;
                for (int k = 0; k < 8; k++)
                {
                    uint mask = (crc & 1u) != 0u ? 0xFFFFFFFFu : 0u;
                    crc = (crc >> 1) ^ (Crc32cPoly & mask);
                }
            }
            return ~crc;
        }

        public static CraftFaultFlags Audit(in CraftTelemetrySnapshot t)
        {
            CraftFaultFlags f = CraftFaultFlags.None;
            if (Math.Abs(t.AbigayBarkGain - AbigayBarkGain) > 1e-6) f |= CraftFaultFlags.BarkGain;
            if (Math.Abs(t.CorePetGain - PetGainCore) > 1e-6 || Math.Abs(t.AbigailPetGain - PetGainAbigail) > 1e-6)
                f |= CraftFaultFlags.PetGain;
            if (Math.Abs(t.GallopAMs - GallopAMs) > 1e-6 || Math.Abs(t.GallopAaMs - GallopAaMs) > 1e-6)
                f |= CraftFaultFlags.GallopTiming;
            if (Math.Abs(t.AnninneTailDeg - AnninneTailDeg) > 1e-6) f |= CraftFaultFlags.TailAngle;
            if (Math.Abs(t.HeadY - t.PoodleY) > 1e-9 || !double.IsFinite(t.RiderLeanY)) f |= CraftFaultFlags.HeadStability;
            if (Math.Abs(t.SkyRampWidthFt - SkyRampWidthFt) > 1e-6) f |= CraftFaultFlags.SkyRampDim;
            if (t.HudBottomY > t.CanvasTopY + 1e-9) f |= CraftFaultFlags.HudBelowCanvas;
            if (t.BabylonianSharesCraftedAudio) f |= CraftFaultFlags.BabylonLeak;
            return f;
        }
    }
}
