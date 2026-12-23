// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Bulldog
{
    public readonly record struct BulldogAcousticProfile(
        double ShoulderHeightFt,
        double ChestBarkF0Hz,
        double ThroatFormantHz,
        double NoseMoistureWet01,
        double NoseSpecularGlint,
        bool TeaRoomY200PathClear,
        bool SeparateFromPoodleBow
    );

    public static class BrownBulldogKernel
    {
        public const double HeightInches = 15.0;
        public const double TeaRoomCorridorYFt = 200.0;

        public static BulldogAcousticProfile Evaluate(
            double npcYFt,
            double excitation01,
            double roomAbsorptionAlpha
        )
        {
            double exc = Math.Clamp(excitation01, 0.0, 1.0);
            double alpha = Math.Clamp(roomAbsorptionAlpha, 0.05, 0.98);
            return new BulldogAcousticProfile(
                ShoulderHeightFt: HeightInches / 12.0,
                ChestBarkF0Hz: 320.0 + exc * 45.0,
                ThroatFormantHz: 640.0 + exc * 90.0,
                NoseMoistureWet01: 0.88,
                NoseSpecularGlint: 0.82 * (1.0 - alpha * 0.15),
                TeaRoomY200PathClear: Math.Abs(npcYFt - TeaRoomCorridorYFt) >= 18.0,
                SeparateFromPoodleBow: true
            );
        }

        public static bool VerifyInvariants()
        {
            BulldogAcousticProfile sample = Evaluate(150.0, 0.5, 0.25);
            return Math.Abs(HeightInches - 15.0) <= 1e-9
                && sample.SeparateFromPoodleBow
                && sample.TeaRoomY200PathClear
                && sample.NoseMoistureWet01 >= 0.8;
        }
    }
}
