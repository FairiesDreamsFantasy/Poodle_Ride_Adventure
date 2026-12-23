// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.Characters.Poodles.Audio
{
    public enum VoiceProfileId
    {
        Abigay = 0,
        AnninneAmelia = 1,
        Dymond = 2,
        Abigail = 3,
        ClassicA = 4,
        ClassicAA = 5,
        Babylonian = 6
    }

    public readonly record struct FormantBand(double CenterHz, double BandwidthHz, double Amplitude);

    public readonly record struct VoicePreset(
        VoiceProfileId Id,
        double F0Hz,
        double OutputGain,
        double OpenQuotient,
        FormantBand[] Bands,
        bool CraftedAllowed
    );

    public static class FormantSynthBankKernel
    {
        public const double AbigayMainYipGain = 0.5125;

        public static VoicePreset GetPreset(VoiceProfileId id) => id switch
        {
            VoiceProfileId.Babylonian => new(id, 0.0, 0.0, 0.0, Array.Empty<FormantBand>(), false),
            VoiceProfileId.Abigay => new(id, 360.0, AbigayMainYipGain, 0.56, new FormantBand[]
            {
                new(680, 95, 0.88), new(1420, 130, 0.64), new(2680, 185, 0.36), new(3750, 240, 0.18)
            }, true),
            VoiceProfileId.AnninneAmelia => new(id, 374.0, 0.500, 0.54, new FormantBand[]
            {
                new(705, 92, 0.86), new(1480, 128, 0.66), new(2790, 180, 0.38), new(3890, 235, 0.20)
            }, true),
            VoiceProfileId.Dymond => new(id, 330.0, 0.500, 0.62, new FormantBand[]
            {
                new(590, 105, 0.92), new(1310, 140, 0.62), new(2520, 195, 0.34), new(3520, 250, 0.16)
            }, true),
            VoiceProfileId.Abigail => new(id, 385.0, 0.500, 0.52, new FormantBand[]
            {
                new(725, 88, 0.84), new(1560, 122, 0.68), new(2880, 175, 0.40), new(4020, 225, 0.22)
            }, true),
            VoiceProfileId.ClassicAA => new(id, 320.0, 0.480, 0.64, new FormantBand[]
            {
                new(560, 110, 0.90), new(1240, 150, 0.58), new(2400, 210, 0.30), new(3380, 260, 0.14)
            }, true),
            _ => new(id, 345.0, 0.485, 0.60, new FormantBand[]
            {
                new(620, 102, 0.89), new(1360, 142, 0.60), new(2580, 200, 0.32), new(3600, 250, 0.15)
            }, true)
        };

        public static double GlottalExcitation(double phase01, double openQuotient)
        {
            double t = phase01 - Math.Floor(phase01);
            double oq = Math.Clamp(openQuotient, 0.25, 0.88);
            if (t >= oq) return 0.0;
            double u = t / oq;
            return (3.0 * u * u - 4.0 * u * u * u) * (1.0 - u);
        }
    }
}
