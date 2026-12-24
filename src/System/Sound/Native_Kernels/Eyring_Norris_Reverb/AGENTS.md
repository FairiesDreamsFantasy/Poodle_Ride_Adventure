# Protected Native Kernels — System/Sound/Native_Kernels/Eyring_Norris_Reverb

## 2000% Ultra-Broad Protection Notice
All files inside `src/System/Sound/Native_Kernels/Eyring_Norris_Reverb/` are protected under 2000% Ultra-Broad Craftsmanship Protections.

### Scientific Architecture
- **Eyring-Norris-Knudsen Reverberation Equation**: $RT_{60} = \frac{0.161\,V}{-S \ln(1 - \bar{\alpha}) + 4 m V}$ derived strictly from real room dimensions `(width, length, ceiling)` and surface absorption coefficients.
- **ISO 9613-1 Atmospheric Attenuation**: Temperature- and humidity-dependent air absorption constant $m(f, T, RH)$ and high-frequency damping cutoff.
- **Image-Source Early Reflections**: First-order 6-wall mirror reflections + Room Constant $R = \frac{S \bar{\alpha}}{1 - \bar{\alpha}}$ and Critical Distance $D_c = 0.141 \sqrt{Q R}$.
- **Schroeder Comb + Allpass FDN Tank**: 4 parallel feedback comb filters with one-pole HF damping + 2 series allpass diffusers, BIBO-clamped (`feedback <= 0.96`, `cutoff < 0.45 * fs`) for WebKit/CoreAudio stability.
- **Acoustic Dry Zones**: Preserves zero-reverb rules for open porches, archways, and the Meditation Hall.
