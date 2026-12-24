// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Visuals LOD & VRAM Budget AI (C# 12)

using System;

namespace PoodleRideAdventure.System.AI.Vram
{
    public enum LodTier : byte { Ultra = 0, High = 1, Medium = 2, Eco = 3 }

    public readonly record struct CanvasClampResult(uint BackingW, uint BackingH, double EffectiveDpr, ulong Rgba8Bytes);

    public sealed class VramLodGovernor
    {
        public const uint IPadMaxW = 1200U;
        public const uint IPadMaxH = 800U;
        public const double IPadMaxDpr = 1.0;
        public const double DefaultTargetMs = 16.6666667;
        public const ulong DefaultCapBytes = 48UL * 1024UL * 1024UL;

        public LodTier Tier { get; private set; } = LodTier.High;
        public double QualityScale { get; private set; } = 1.0;
        public ulong UsedBytes { get; private set; }
        public ulong CapBytes { get; }

        private readonly double _targetMs;
        private double _integralErr;
        private double _prevErr;
        private uint _downStreak;
        private uint _upStreak;

        public VramLodGovernor(ulong capBytes = DefaultCapBytes, double targetFrameMs = DefaultTargetMs)
        {
            CapBytes = capBytes > 0UL ? capBytes : DefaultCapBytes;
            _targetMs = targetFrameMs > 4.0 ? targetFrameMs : DefaultTargetMs;
        }

        public static ulong EstimateSurfaceBytes(uint w, uint h, bool withMipmaps = false)
        {
            ulong b = (ulong)w * h * 4UL;
            return withMipmaps ? ((b * 4UL) / 3UL) : b;
        }

        public static CanvasClampResult ClampCanvas(uint cssW, uint cssH, double deviceDpr, bool isIPadOSSafari)
        {
            double dpr = deviceDpr > 0.5 ? deviceDpr : 1.0;
            double effDpr = Math.Min(dpr, isIPadOSSafari ? IPadMaxDpr : 2.0);
            double rawW = (cssW > 0U ? cssW : 320U) * effDpr;
            double rawH = (cssH > 0U ? cssH : 240U) * effDpr;
            double capW = isIPadOSSafari ? IPadMaxW : 2560.0;
            double capH = isIPadOSSafari ? IPadMaxH : 1440.0;

            if (rawW > capW || rawH > capH)
            {
                double s = Math.Min(capW / rawW, capH / rawH);
                rawW *= s;
                rawH *= s;
            }
            uint bw = (uint)Math.Clamp(Math.Round(rawW), 160.0, capW);
            uint bh = (uint)Math.Clamp(Math.Round(rawH), 120.0, capH);
            return new CanvasClampResult(bw, bh, effDpr, EstimateSurfaceBytes(bw, bh));
        }

        public bool AllocateSurface(ulong bytes)
        {
            if (UsedBytes + bytes > CapBytes) return false;
            UsedBytes += bytes;
            return true;
        }

        public void ReleaseSurface(ulong bytes) =>
            UsedBytes = UsedBytes >= bytes ? (UsedBytes - bytes) : 0UL;

        public double StepFrame(double frameMs)
        {
            double clamped = Math.Clamp(frameMs, 2.0, 200.0);
            double err = (_targetMs - clamped) / _targetMs;
            _integralErr = Math.Clamp(_integralErr + err, -8.0, 8.0);
            double deriv = err - _prevErr;
            _prevErr = err;

            QualityScale = Math.Clamp(QualityScale + (0.035 * err) + (0.008 * _integralErr) + (0.015 * deriv), 0.50, 1.00);
            double pressure = (double)UsedBytes / CapBytes;

            if (clamped > _targetMs * 1.18 || pressure > 0.85)
            {
                _downStreak++;
                _upStreak = 0;
                if (_downStreak >= 12U && Tier < LodTier.Eco)
                {
                    Tier = (LodTier)((byte)Tier + 1);
                    _downStreak = 0;
                }
            }
            else if (clamped < _targetMs * 0.84 && pressure < 0.65)
            {
                _upStreak++;
                _downStreak = 0;
                if (_upStreak >= 45U && Tier > LodTier.Ultra)
                {
                    Tier = (LodTier)((byte)Tier - 1);
                    _upStreak = 0;
                }
            }
            else
            {
                _downStreak = 0;
                _upStreak = 0;
            }
            return QualityScale;
        }

        public static double ParticleBudgetScale(LodTier tier) => tier switch
        {
            LodTier.Ultra => 1.00,
            LodTier.High => 0.80,
            LodTier.Medium => 0.55,
            LodTier.Eco => 0.30,
            _ => 0.55
        };
    }
}
