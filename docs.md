# Design & Architecture Documentation

## Intention

Build a visual food configurator for Fulala — a Chinese restaurant in Prague with a live digital menu at menu.fulala.cz. The configurator should feel like a **toy**, not a form. You see the food, you tap it, you configure it. Fast, playful, visual.

The end goal is allergen-based subdomain configurators:
- `bezryze.menu.fulala.cz` — without rice (allergen-free variants)
- `beznudli.menu.fulala.cz` — without noodles
- `bezmleka.menu.fulala.cz` — without dairy

Each subdomain pre-filters the menu and gives you a visual playground to build your meal.

## Design Evolution

### Attempt 1: Linear Wizard
**Style:** Pastel bubblegum, step-by-step flow (pick category → pick item → configure modifiers → review)
**Result:** Too linear, too form-like. The user said: "this configurator is too linear — the one I have in mind should be visual based! You can see each part and switch things in/out quickly. It's the art that matters, not the information!"

### Attempt 2: Flat Builder (Dark Arcade)
**Style:** Dark arcade theme with neon accents. Everything on one screen — category tabs, item picker rail, hero card, modifier chips, allergen filter strip.
**Result:** Better layout (everything visible at once), but still information-heavy. DOM-based grid. Pixi.js was just decorative background blobs.

### Attempt 3: Radial Plate (Touchwert-inspired)
**Style:** Inspired by [Touchwert](https://touchwert.com/) touch-table restaurant systems. Central plate in Pixi.js canvas, food items as colored tokens orbiting around it. DOM reduced to thin glass-morphism overlay.
**Result:** Closer to the vision but still not there. User said "none of the attempts are good" — the visual craft needs to go much further. The food should look real, tactile, 3D.

### What's Missing
The core UX pattern (radial selection) might be right, but the visual execution needs:
- **Real food imagery** or highly stylized illustrated food (not emoji tokens)
- **3D/isometric perspective** — depth, shadows, materiality
- **Tactile textures** — wood grain, ceramic plate, fabric, paper
- **Micro-interactions** — squish, bounce, steam, sizzle
- **Sound design** — tap sounds, selection feedback
- **The "wow" factor** — this should feel like an art piece, not a UI

## Architecture

### State Machine (`src/state/machine.ts`)

Flat builder model — one screen, all state in `BuilderConfig`:

```
State = 'loading' | 'builder'

BuilderConfig {
  categories        — all menu categories
  selectedCategory  — current category
  selectedItem      — current item on the plate
  modifiers         — selected modifier values
  tier              — selected price tier
  allergenFilter    — allergen numbers to exclude
}
```

Actions: `DATA_LOADED`, `SELECT_CATEGORY`, `SELECT_ITEM`, `SET_MODIFIER`, `SELECT_TIER`, `TOGGLE_ALLERGEN`, `RESET`

Pure function: `transition(store, action) → store`

### Visual Layers

```
z-index: 0  — Pixi.js canvas (full-screen, fixed)
               ├── Wood grain background
               ├── Dashed orbit ring
               ├── Central plate (shadow + body + rim + text)
               └── Food tokens (glow + circle + emoji + label + connecting line)

z-index: 1  — DOM overlay (pointer-events: none container, children get events)
               ├── Top bar (logo + category tabs)
               ├── Allergen strip (bez: filter chips)
               └── Bottom bar (modifier chips + tier selector + price)
```

### Data Flow

```
Convex API → fetchFullMenu() → dispatch(DATA_LOADED)
                                      ↓
                              transition(store, action)
                                      ↓
                              ├── render() → DOM overlay
                              └── syncScene() → Pixi RadialScene.update()
```

User interactions flow back through `dispatch()`:
- DOM clicks → dispatch action directly
- Pixi token clicks → `scene.setOnSelect(cb)` → dispatch `SELECT_ITEM`

### Key Design Decisions

1. **Pixi.js as primary layer** — Canvas is the main visual, DOM is overlay. Not the other way around.
2. **No framework** — Vanilla TS. Each render blows away innerHTML. Simple, no virtual DOM overhead.
3. **Pure state machine** — All state transitions are pure functions. Easy to test (24 tests, 0 mocking).
4. **Live API, no local DB** — Reads directly from Convex. Menu changes reflect immediately.
5. **Allergen-first UX** — The "bez" filter is prominent, not hidden in settings.

## File Reference

| File | Purpose |
|------|---------|
| `src/client/types.ts` | TypeScript types matching Convex schema |
| `src/client/api.ts` | Convex HTTP API client |
| `src/client/api.test.ts` | Contract tests against fixture snapshot |
| `src/client/__fixtures__/full-menu.json` | Curl snapshot from live API |
| `src/state/actions.ts` | Action union type |
| `src/state/machine.ts` | State machine (createStore, transition, getAvailableItems) |
| `src/state/machine.test.ts` | 11 state machine tests |
| `src/pixi/scene.ts` | RadialScene class — plate + tokens + orbit |
| `src/pixi/app.ts` | Pixi Application singleton |
| `src/pixi/particles.ts` | Burst particle effect on selection |
| `src/pixi/transitions.ts` | Ripple transition effect |
| `src/pixi/blobs.ts` | [UNUSED] Old background blobs |
| `src/components/Overlay/` | Current DOM overlay |
| `src/components/Builder/` | [UNUSED] Old DOM grid builder |
| `src/components/App/` | [UNUSED] Old app shell |
| `src/components/shared/` | Chip, Badge, ProgressBar atoms |
| `src/styles/` | SCSS tokens, reset, layers, animations |
| `src/main.ts` | Boot sequence, dispatch loop, scene sync |

## OpenSpec Artifacts

The `openspec/changes/fulala-food-configurator/` directory contains the spec-driven development artifacts:
- `proposal.md` — Original 5-capability proposal
- `design.md` — 7 architectural decisions
- `specs/` — 5 spec files (29 requirements, 50 scenarios)
- `tasks.md` — 52 checkboxed tasks (partially complete)

These reflect the original linear-wizard design and are partially outdated after the architecture pivots.
