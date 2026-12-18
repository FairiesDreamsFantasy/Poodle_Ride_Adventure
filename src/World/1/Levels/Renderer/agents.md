# World 1 Levels Renderer Protection Guidelines

## 2000% Ultra-Broad Protection
- `index.tsx` is a protected visual renderer for World 1 Levels 2–20 (`path-based` and `exploratory` arenas) in Poodle Ride Adventure.
- All dimensions, surfaces, palettes, and portal gate markers MUST be derived dynamically from `WORLD_1_ARENA_BLUEPRINTS` and `CourseGraphEngine`.
- Do NOT introduce hardcoded dimensions, stub out render functions, or expose raw X/Y coordinates on distance-spine path courses.
