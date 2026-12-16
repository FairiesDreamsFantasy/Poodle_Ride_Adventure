# Interstitial Ad Policy Protection Guidelines

## 2000% Ultra-Broad Protection
- `index.tsx` is the authoritative `InterstitialAdPolicyEngine` under `System/AI/In-Game/Category/UI/Ads/Policy/`.
- Pre-gameplay ads play right after `"Ride Now"` (and on restart) before entering the play area.
- Main Game ads play strictly **between levels** (never between courses, segments, or intra-level rooms).
- Arena-Based Mode (East of Selector House, World 1 Levels 1–20, Opossum Ride Adventure model) is strictly exempt from interstitial ads.
- Do NOT scatter hardcoded ad checks back into UI or movement modules; extend `MAIN_GAME_LEVEL_REGISTRY` declaratively here.
