// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.Characters.Poodles.Rhythm
{
    public enum GaitCadence
    {
        Stopped = 0,
        NyhabinghiVSlow = 1,
        NyhabinghiSlow = 2,
        GallopA400ms = 3,
        GallopAA300ms = 4
    }

    public readonly record struct RhythmTick(bool PulseFired, uint BeatOrdinal, uint UnitIndex16, double AccentGain, double PeriodMs);

    public sealed class NyhabinghiClock
    {
        public double Phase01 { get; private set; }
        public uint UnitIndex16 { get; private set; }
        public ulong CycleCount { get; private set; }
        public GaitCadence Cadence { get; set; }
        public bool IsCraftedPoodle { get; }

        public NyhabinghiClock(GaitCadence cadence, bool isCraftedPoodle)
        {
            Cadence = cadence;
            IsCraftedPoodle = isCraftedPoodle;
        }

        public static double PeriodMs(GaitCadence c) => c switch
        {
            GaitCadence.NyhabinghiVSlow => 1180.0,
            GaitCadence.NyhabinghiSlow => 820.0,
            GaitCadence.GallopAA300ms => 300.0,
            GaitCadence.GallopA400ms => 400.0,
            _ => 0.0
        };

        public RhythmTick Advance(double dtMs)
        {
            if (!IsCraftedPoodle || dtMs <= 0.0) return new(false, 0, 0, 0.0, 0.0);
            double period = PeriodMs(Cadence);
            if (period <= 0.0) return new(false, 0, 0, 0.0, 0.0);

            uint prevUnit = ((uint)Math.Floor(Phase01 * 16.0)) & 15u;
            double next = Phase01 + (Math.Min(period * 0.45, dtMs) / period);
            if (next >= 1.0)
            {
                CycleCount++;
                next -= Math.Floor(next);
            }
            Phase01 = next;
            uint nextUnit = ((uint)Math.Floor(next * 16.0)) & 15u;
            UnitIndex16 = nextUnit;

            if (nextUnit != prevUnit)
            {
                if (Cadence is GaitCadence.GallopA400ms or GaitCadence.GallopAA300ms)
                {
                    if (nextUnit == 0u) return new(true, 1u, nextUnit, 1.00, period);
                    if (nextUnit == 4u) return new(true, 2u, nextUnit, 0.84, period);
                    if (nextUnit == 9u) return new(true, 3u, nextUnit, 0.92, period);
                }
                else
                {
                    if (nextUnit == 0u) return new(true, 1u, nextUnit, 1.00, period);
                    if (nextUnit == 3u) return new(true, 2u, nextUnit, 0.72, period);
                    if (nextUnit is 8u or 12u) return new(true, 3u, nextUnit, 0.80, period);
                }
            }
            return new(false, 0, nextUnit, 0.0, period);
        }
    }
}
