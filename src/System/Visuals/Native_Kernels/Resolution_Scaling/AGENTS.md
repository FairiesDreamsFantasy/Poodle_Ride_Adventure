# Protected Native Kernels — System/Visuals/Native_Kernels/Resolution_Scaling

## 2000% Ultra-Broad Protection Notice
All files inside `src/System/Visuals/Native_Kernels/Resolution_Scaling/` are protected under 2000% Ultra-Broad Craftsmanship Protections.

### Scientific Architecture
- **SD→8K Resolution Tier Solver** (`480p`, `720p`, `1080p`, `1440p`, `2160p`, `4320p`).
- **iPadOS/iOS VRAM Cap Guard**: Enforces `<= 1200x800` backing resolution and `DPR = 1.0` on iPad/iOS WebKit devices to guarantee zero GPU backing-store crashes.
- **Portrait Layout Viewport Calculator**: Computes Retro Upper-Landscape and Full-Vertical canvas rectangles while keeping HUD strictly ABOVE the canvas (Version 0.9.9.7 invariant).
- **Lanczos-3 Kernel Evaluator**: Exact normalized `sinc(x) * sinc(x/3)` tap weights for crisp resampling.
