## Why

Fulala.cz has a rich real-time menu system (menu.fulala.cz) powered by Convex, but customers have no way to playfully explore and configure their meal — choosing noodle types, spice levels, broth, quantity tiers — before ordering. A tactile, visual configurator turns menu browsing into a delightful, game-like experience that increases engagement and average order value. The menu data already exists with modifiers, price tiers, allergens, and dietary tags — it just needs a front-end that makes configuring fun.

## What Changes

- **New standalone Vite + TypeScript app** at fulala-food-configurator with Pixi.js canvas for playful visual feedback and SCSS modules for atomic, Josh Comeau-style CSS
- **Recursive question loop UI**: Category → Item → Modifiers (noodle type, spice, broth, temperature, quantity tier) → Review — each step rendered as a bubbly, tactile card with spring animations
- **Live data pipeline** fetching categories, menu items, and modifiers from the Convex backend via its HTTP API (read-only, no mutations)
- **Pixi.js visual layer** rendering particle effects, squishy item previews, and playful transitions (playdoh/bubblegum aesthetic)
- **Configuration summary** showing selected item with all chosen modifiers, allergen badges, price (multi-tier aware), and dietary tags
- **TDD-first test suite**: Vitest unit tests for data transforms and state machine, Playwright E2E for the full configurator flow
- **Curl-validated API contract**: test fixtures generated from real endpoint responses to guarantee data shape fidelity

## Capabilities

### New Capabilities

- `menu-data-client`: Fetches categories, items, and full menu from Convex HTTP API. Normalizes response into typed TypeScript models. Curl-tested contract against live endpoints.
- `configurator-state`: State machine driving the recursive question loop (idle → category-select → item-select → modifier-config → review → done). Manages selections, back-navigation, and reset.
- `configurator-ui`: Atomic SCSS component library — cards, chips, badges, buttons, progress indicator. Spring/bounce one-liner CSS animations. Responsive, mobile-first.
- `pixi-visual-layer`: Pixi.js canvas overlay for particle bursts, squishy blob previews, and transition effects tied to configurator state changes.
- `configurator-app`: Top-level app shell wiring data client, state machine, UI components, and Pixi layer together. Vite entry point, hot reload, dev server.

### Modified Capabilities

_(none — greenfield project, no existing specs)_

## Impact

- **New dependencies**: Vite, TypeScript, Pixi.js v8, SCSS (sass), Vitest, Playwright
- **External API dependency**: Convex HTTP endpoints from fulala-live-menu (read-only). No writes, no mutations. Data shapes validated by curl fixtures.
- **No changes to fulala-live-menu**: The existing menu system is untouched. This project reads from it.
- **Deployment**: Standalone SPA, deployable to Vercel/Netlify independently
