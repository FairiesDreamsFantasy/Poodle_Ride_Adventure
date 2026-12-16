# Accessibility / Narration / Arena

Modular registry for Arena/Level double-tap descriptions (`Cedella a-a` and `Arden Denis u-u`), dynamically resolving dimensions via `PlaceResolverGeneralEngine`, `CourseGraphEngine`, `World/1/Progression`, and `SmartArenaSectorGeometryEngine`.

## Code Inventory
- **`index.tsx`**: Barrel re-exporting `./Registry`.
- **`Registry.tsx`**:
  - Exports `ArenaDescriptionContext`, `ArenaDescriptionBuilder`, and `resolveArenaDescription(state: GameState)`.
  - `EXACT_AREA_BUILDERS`: Dedicated crafted descriptions covering:
    - **Rasta-Manor (Level 0)**: `Foyer` (`Floor`, `Sky` 90-ft perimeter walkway & 19.5-ft Sky Ramp, `Cellar` 50-ft Tarcist), `RuggedPlayField`, `SimulatedGardenArea`, `MeditationHall`, `MeditationHallLibrary`, `TheGrandPlayground`, `Garden`, `FrontPorch`, `BackPorch`, `Sidewalk`, `Street`, `Cellar`, `CellarRamp`, `BoilerRoom`, `Kitchen`, `DishWasherArea`, `GrandBallroom`, `GrandDiningRoom`, `CommunalStore`, `EastGrandArcade`, `WestGrandArcade`, `EastCommunalSpace`, `WestCommunalSpace`, `TheGrandGym`, `NarrowDressageGym`, `EmployeesLivingQuarters`, `RastaManor2ndFloor`, `RastaManor3rdFloor`, `WestManorPath`, `EastManorPath`, `LobbyStairwayAndRamps`, `SouthwestMezzanineStairwayAndRamps`.
    - **Selector & AI Arenas**: `SelectorHouse`, `Selector_House`, `AIGeneratedLevel`, and dynamic `ai_gen_*` multi-sector arenas (reporting sector index, grid coordinates, gateways, interior doorways, surface, and solid South wall enclosure on Sector 0).
    - **Courses & Main Game Hubs**: `Soca_Path`, `Do_You_Remember_This`, `WandasWarpHouse`, `MariasWarpCastle`, `AllisonsPorch`, `AllisonsFoyer`, `Allisons2ndFloor`, `Allisons3rdFloor`, `AllisonsRooftop`, `WesternWarpRoom`, `AllisonsStore`, `AllisonsMountainsWarpRoom`, `AllisonsRestaurant`, and all 7 `AdventureHouse*` zones.
  - Dynamic fallbacks: World 1 Blueprints (`Levels 2-20`), `CourseGraphEngine` segments, and unified `PlaceResolverGeneralEngine` metadata.
- **Polyglot Companion Suite** & **`AGENTS.md`**.

## Primary Consumer
- `src/System/Keyboards_and_Controllers/Keyboard/Multitap/General/index.tsx` (`a-a` / `u-u`).
