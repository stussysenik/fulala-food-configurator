## Context

Fulala.cz runs a real-time menu system on Convex (SvelteKit frontend at menu.fulala.cz). The backend exposes query functions (`menu:getFullMenu`, `menu:getCategories`, `menu:getMenuItems`) callable via Convex's HTTP API. Menu items have rich data: modifiers (noodle type, spice, broth, temperature), price tiers (4ks/6ks/12ks), EU allergens, dietary tags, Chinese characters, and images.

This configurator is a **separate standalone SPA** — no shared runtime with fulala-live-menu. It reads from the same Convex backend but owns its own build, deploy, and test pipeline.

## Goals / Non-Goals

**Goals:**

- Playful, tactile configurator that makes food selection feel like play-doh/bubblegum — squishy, springy, delightful
- Recursive question loop: each answer narrows the next question (category → items → modifiers → review)
- Real data from Convex, validated by curl contract tests
- Pixi.js canvas for visual delight (particles, blobs), DOM for accessibility and interaction
- Atomic SCSS — every component is a single-responsibility module, Josh Comeau-style custom properties + spring animations
- TDD: state machine logic fully unit-tested, UI flows E2E-tested
- Ship feature-by-feature in gated slices — each slice independently testable

**Non-Goals:**

- No order submission — this is a configurator/explorer, not a checkout
- No admin panel — read-only consumer experience
- No SSR — pure client-side SPA
- No i18n in v1 — English-first (Czech names come from data naturally)
- No image upload or Convex mutations

## Decisions

### 1. Vanilla TypeScript + Pixi.js (no framework)

**Why**: Minimal bundle, maximum control over the render loop. The configurator is a single interactive flow, not a multi-page app. A framework adds weight without value here. DOM elements created via tiny helper functions, not JSX.

**Alternatives considered**: React (too heavy for this), Svelte (already used in fulala-live-menu — avoid coupling), Lit (close but Pixi integration cleaner without shadow DOM)

### 2. SCSS Modules with CSS custom properties

**Why**: Atomic design maps perfectly to SCSS modules — one file per component, scoped by naming convention (BEM-lite). Custom properties enable the playful theme (spring durations, squish scales, bubblegum palette) from a single token file. Josh Comeau-style: prefer `clamp()` over breakpoints, `@layer` for cascade control, fluid type.

**File pattern**: `src/styles/_tokens.scss` (design tokens), `src/components/<name>/<name>.module.scss`

### 3. Finite state machine for configurator flow

**Why**: The recursive loop (idle → category → item → modifiers → review) is a classic FSM. Each state knows its valid transitions, what data it needs, and what it renders. Makes back-navigation trivial (pop state stack). Pure function — infinitely testable.

**Shape**:
```
type State =
  | { step: 'loading' }
  | { step: 'category-select', categories: Category[] }
  | { step: 'item-select', category: Category, items: MenuItem[] }
  | { step: 'modifier-config', item: MenuItem, modifiers: Partial<Modifiers> }
  | { step: 'review', item: MenuItem, modifiers: Modifiers, tier: PriceTier }
```

### 4. Convex HTTP API via fetch (no SDK)

**Why**: We only need 2-3 read queries. The Convex JS SDK pulls in WebSocket machinery we don't need. Plain `fetch` to `POST /api/query` with `{"path": "menu:getFullMenu", "args": {}}` is lighter and curl-testable.

**Contract testing**: Curl the live endpoint, snapshot the response shape, generate TypeScript types + test fixtures from it. Vitest tests assert our client parses these fixtures correctly.

**URL**: Configured via `VITE_CONVEX_URL` env var pointing to the Convex deployment.

### 5. Pixi.js v8 as overlay canvas

**Why**: Pixi handles the visual delight layer — particle bursts on selection, squishy blob morphs, background texture. It runs in a `<canvas>` positioned behind the DOM UI. DOM stays accessible and interactive; Pixi stays decorative and performative.

**Integration**: Single `PixiApp` instance created on mount, state machine emits events that trigger Pixi animations. No Pixi elements are interactive — all interaction is DOM.

### 6. Feature slices (gated, validated)

Each feature is a vertical slice delivered in order:

1. **Data layer** — fetch + parse + types + contract tests
2. **State machine** — transitions + unit tests
3. **UI shell** — category cards + SCSS tokens + layout
4. **Item select** — filtered items + modifier detection
5. **Modifier config** — dynamic form from item.modifiers schema
6. **Review** — summary card + price tier + allergens
7. **Pixi layer** — particles + blobs + transitions
8. **Polish** — spring animations, textures, mobile responsive

Each slice has: types → tests → implementation → visual verification.

### 7. Project structure

```
src/
├── main.ts                    # Entry: mount app, init Pixi
├── client/
│   ├── api.ts                 # Convex fetch client (2 functions)
│   ├── types.ts               # Menu data types (from curl contract)
│   └── api.test.ts            # Contract parse tests
├── state/
│   ├── machine.ts             # FSM: transition(state, action) → state
│   ├── actions.ts             # Action type definitions
│   └── machine.test.ts        # State transition tests
├── components/
│   ├── App/                   # Shell: mounts current step
│   ├── CategorySelect/        # Grid of category cards
│   ├── ItemSelect/            # List of items in category
│   ├── ModifierConfig/        # Dynamic modifier form
│   ├── Review/                # Summary + price + allergens
│   └── shared/                # Badge, Chip, Button, Card atoms
├── pixi/
│   ├── app.ts                 # PixiApp singleton
│   ├── particles.ts           # Burst effect on selection
│   ├── blobs.ts               # Squishy background blobs
│   └── transitions.ts         # Step transition animations
├── styles/
│   ├── _tokens.scss           # Design tokens (colors, springs, sizes)
│   ├── _reset.scss            # Minimal reset
│   └── _layers.scss           # @layer definitions
└── index.html                 # Vite entry HTML
```

## Risks / Trade-offs

**[Convex API availability]** → Configurator is read-only; if Convex is down, show cached data from localStorage or a graceful empty state. No retry loops.

**[Pixi.js bundle size (~200KB)]** → Acceptable for a visual-first experience. Tree-shake unused Pixi modules. Lazy-load the Pixi layer after first paint.

**[No framework = manual DOM]** → Mitigated by keeping the component count small (~8 components) and using a simple render pattern: `component(state) → HTMLElement`. The FSM is the framework.

**[Convex deployment URL discovery]** → URL must be configured at build time via env var. For dev, proxy or use the known deployment URL. Contract tests run against snapshot fixtures, not live API.
