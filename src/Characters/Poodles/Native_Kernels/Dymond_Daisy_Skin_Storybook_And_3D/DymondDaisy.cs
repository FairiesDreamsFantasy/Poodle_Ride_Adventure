// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Poodles.DymondDaisy
{
    public enum StorybookZone
    {
        WandasWarpHouse = 0,
        DecisionZone = 1,
        StorybookCourse = 2
    }

    public sealed class DymondDaisyKernel
    {
        public const double YellowUndertoneWeight = 0.1000;
        public const double PettingGain = 1.040;
        public const double WarmBarkHz = 590.0;
        public const uint DymondPoodleId = 3u;

        public uint CurrentPoodleId { get; private set; }
        public uint SavedPriorPoodleId { get; private set; }
        public bool HasAutoSwitched { get; private set; }
        public StorybookZone ActiveZone { get; private set; } = StorybookZone.WandasWarpHouse;

        public DymondDaisyKernel(uint initialPoodleId)
        {
            CurrentPoodleId = initialPoodleId;
            SavedPriorPoodleId = initialPoodleId;
        }

        private static double SrgbToLinear(double c)
        {
            double x = Math.Clamp(c, 0.0, 1.0);
            return x <= 0.04045 ? x / 12.92 : Math.Pow((x + 0.055) / 1.055, 2.4);
        }

        private static double LinearToSrgb(double l)
        {
            double x = Math.Clamp(l, 0.0, 1.0);
            return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.Pow(x, 1.0 / 2.4) - 0.055;
        }

        public static (double R, double G, double B) BlendYellowUndertone(double pr, double pg, double pb)
        {
            const double w = YellowUndertoneWeight;
            double yr = SrgbToLinear(248.0 / 255.0);
            double yg = SrgbToLinear(224.0 / 255.0);
            double yb = SrgbToLinear(140.0 / 255.0);
            return (
                LinearToSrgb((1.0 - w) * SrgbToLinear(pr) + w * yr),
                LinearToSrgb((1.0 - w) * SrgbToLinear(pg) + w * yg),
                LinearToSrgb((1.0 - w) * SrgbToLinear(pb) + w * yb)
            );
        }

        public void TransitionZone(StorybookZone target)
        {
            if (target == StorybookZone.DecisionZone)
            {
                ActiveZone = StorybookZone.DecisionZone;
                return;
            }
            if (target == StorybookZone.StorybookCourse)
            {
                if (!HasAutoSwitched && CurrentPoodleId != DymondPoodleId)
                {
                    SavedPriorPoodleId = CurrentPoodleId;
                    CurrentPoodleId = DymondPoodleId;
                    HasAutoSwitched = true;
                }
                ActiveZone = StorybookZone.StorybookCourse;
                return;
            }
            if (target == StorybookZone.WandasWarpHouse)
            {
                if (HasAutoSwitched)
                {
                    CurrentPoodleId = SavedPriorPoodleId;
                    HasAutoSwitched = false;
                }
                ActiveZone = StorybookZone.WandasWarpHouse;
            }
        }
    }
}
