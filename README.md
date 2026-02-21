# Fulala Food Configurator

A visual, radial food configurator for [fulala.cz](https://fulala.cz) menu items. Built with Pixi.js + SCSS — no framework, just vanilla TypeScript.

## What This Is

An experimental interactive food configurator inspired by [Touchwert](https://touchwert.com/) touch-table restaurant systems. The idea: you see a plate in the center, food items orbit around it, you tap to select. Visual-first — the art matters more than the information.

**This is a prototype / proof-of-concept.** The visual direction isn't finalized — the codebase documents several pivots (linear wizard → flat builder → radial plate) as the concept evolved.

## The Vision

- **bezryze.menu.fulala.cz** — configurator without rice
- **beznudli.menu.fulala.cz** — configurator without noodles
- **bezmleka.menu.fulala.cz** — configurator without dairy

Allergen-based subdomain configurators. ShakeShack-style fast configuration. Gamified hospitality through visual interaction.

The "bez" (Czech for "without") concept: toggle allergens to instantly see what you can eat, visually.

## Current State

Working prototype with:
- Pixi.js v8 radial scene (central plate + orbital food tokens)
- Real data from Convex backend (`menu.fulala.cz`)
- Category switching, allergen filtering, price tier selection
- Glass-morphism DOM overlay for controls
- 24 passing tests (Vitest)

**Not finalized:** The visual style needs more work. Multiple directions were explored but none hit the mark yet. See [docs.md](./docs.md) for the full design exploration history.

## Tech Stack

| Layer | Tech |
|-------|------|
| Canvas | Pixi.js v8 |
| Styles | SCSS modules + CSS custom properties |
| Language | TypeScript (strict) |
| Build | Vite 6 |
| Tests | Vitest (unit) + Playwright (e2e, planned) |
| Data | Convex HTTP API (read-only) |

## Quick Start

```bash
cp .env.example .env
npm install
npm run dev
```

## Scripts

```bash
npm run dev       # Vite dev server
npm run build     # TypeScript check + Vite build
npm run test      # Vitest (24 tests)
npm run test:e2e  # Playwright (not yet written)
```

## Project Structure

```
src/
├── client/          # Convex API client + types + fixtures
├── state/           # State machine (flat builder model)
├── pixi/            # Pixi.js radial scene + particles + transitions
├── components/
│   ├── Overlay/     # DOM overlay (category tabs, allergens, price)
│   ├── Builder/     # [DEAD] old DOM grid layout
│   ├── App/         # [DEAD] old app shell
│   └── shared/      # Chip, Badge atoms
└── styles/          # SCSS tokens, reset, layers, animations
```

## Data Source

Reads from the live Convex deployment powering `menu.fulala.cz`. The API is read-only — this configurator never writes.

```
POST https://cheery-setter-27.convex.cloud/api/query
{ "path": "menu:getFullMenu", "args": {}, "format": "json" }
```
