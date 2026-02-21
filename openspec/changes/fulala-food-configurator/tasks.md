## 1. Project Scaffold

- [x] 1.1 Initialize package.json with Vite, TypeScript, Pixi.js v8, sass, vitest, playwright, and scripts (dev, build, test, test:e2e)
- [x] 1.2 Create vite.config.ts with SCSS support and TypeScript
- [x] 1.3 Create tsconfig.json with strict mode and path aliases
- [x] 1.4 Create index.html with `<div id="app">` and module script entry
- [x] 1.5 Create .env.example with VITE_CONVEX_URL placeholder
- [x] 1.6 Create vitest.config.ts and playwright.config.ts
- [x] 1.7 Verify `npm run dev` starts Vite at localhost:5173

## 2. Data Layer — Menu Client + Contract Tests

- [x] 2.1 Create src/client/types.ts with Category, MenuItem, PriceTier, Modifiers, FullMenu interfaces matching Convex schema
- [x] 2.2 Create src/client/api.ts with fetchFullMenu() — POST to VITE_CONVEX_URL/api/query, typed ApiError on failure, env var validation at init
- [x] 2.3 Create test fixture JSON from curl snapshot of menu:getFullMenu response (src/client/__fixtures__/full-menu.json)
- [x] 2.4 Create src/client/api.test.ts — contract tests parsing fixture through client, asserting Category shape, MenuItem with modifiers, MenuItem with priceTiers, ApiError on failure
- [x] 2.5 Verify `npm test` passes all contract tests

## 3. State Machine + Unit Tests

- [x] 3.1 Create src/state/actions.ts with Action union type (DATA_LOADED, SELECT_CATEGORY, SELECT_ITEM, SET_MODIFIER, CONFIRM_MODIFIERS, SELECT_TIER, BACK, RESET)
- [x] 3.2 Create src/state/machine.ts with State union type, transition() pure function, and history stack for BACK navigation
- [x] 3.3 Create src/state/machine.test.ts — test: initial loading state, DATA_LOADED → category-select, SELECT_CATEGORY → item-select (filtered, available only), SELECT_ITEM with modifiers → modifier-config, SELECT_ITEM without modifiers → review (skip), SET_MODIFIER accumulates, CONFIRM_MODIFIERS → review, SELECT_TIER updates tier, BACK pops history, BACK at root is no-op, RESET from any step
- [x] 3.4 Verify all state machine tests pass

## 4. SCSS Foundation — Tokens, Reset, Layers

- [ ] 4.1 Create src/styles/_tokens.scss with CSS custom properties: bubblegum palette (--color-bubblegum, --color-playdoh, --color-cream, --color-accent, --color-price, --color-text), spring timing (--spring-duration, --spring-bounce), radii (--radius-squishy, --radius-pill), fluid spacing scale
- [ ] 4.2 Create src/styles/_reset.scss with minimal CSS reset
- [ ] 4.3 Create src/styles/_layers.scss with @layer definitions (base, tokens, components, utilities)
- [ ] 4.4 Create src/styles/_animations.scss with @keyframes bounce (1 → 1.15 → 0.95 → 1) and fade-slide-in

## 5. Shared Atom Components — Card, Chip, Badge

- [ ] 5.1 Create src/components/shared/Card — DOM helper returning a squishy elevated div with spring hover scale, SCSS module using tokens exclusively
- [ ] 5.2 Create src/components/shared/Chip — pill-shaped toggle button with aria-pressed, bounce on selection, SCSS module
- [ ] 5.3 Create src/components/shared/Badge — small circle/rounded badge for allergen numbers and dietary tags, color-coded, SCSS module
- [ ] 5.4 Create src/components/shared/ProgressBar — 4-step indicator (Category → Item → Configure → Review), filled for completed/current steps

## 6. App Shell + CategorySelect Step

- [ ] 6.1 Create src/main.ts — init state as loading, call fetchFullMenu(), dispatch DATA_LOADED, render into #app, expose dispatch(action) that transitions + re-renders + notifies Pixi
- [ ] 6.2 Create src/components/App/App.ts — shell component that switches on state.step and renders the correct step component, handles error boundary with "Try Again"
- [ ] 6.3 Create src/components/CategorySelect/CategorySelect.ts — responsive grid of Cards, each showing displayName, dispatches SELECT_CATEGORY on tap, SCSS module with clamp() fluid grid
- [ ] 6.4 Verify in browser: app loads, shows categories from API (or fixture fallback), cards are squishy on hover

## 7. ItemSelect Step

- [ ] 7.1 Create src/components/ItemSelect/ItemSelect.ts — list of Cards showing name, nameChinese, description, price (CZK formatted), featured star badge, sweet badge, dispatches SELECT_ITEM on tap
- [ ] 7.2 Add back button dispatching BACK action
- [ ] 7.3 SCSS module with item card layout, price styling, badge placement
- [ ] 7.4 Verify in browser: select category → see filtered items → tap item navigates forward, back button works

## 8. ModifierConfig Step

- [ ] 8.1 Create src/components/ModifierConfig/ModifierConfig.ts — dynamically renders Chip groups only for modifier keys present on item.modifiers (noodleType, spiceLevel, brothType, temperature, fryingDegree)
- [ ] 8.2 Each Chip group dispatches SET_MODIFIER on selection, "Continue" button dispatches CONFIRM_MODIFIERS
- [ ] 8.3 SCSS module with modifier group headings and chip grid layout
- [ ] 8.4 Verify in browser: select noodle item → see modifier chips → select options → continue to review

## 9. Review Step

- [ ] 9.1 Create src/components/Review/Review.ts — summary card with item name, nameChinese, selected modifiers as Chips (read-only), allergen Badges, dietary tag Badges, price with tier selection if priceTiers exist
- [ ] 9.2 Tier Chips dispatch SELECT_TIER, "Start Over" button dispatches RESET
- [ ] 9.3 SCSS module with review card layout, price display, badge rows
- [ ] 9.4 Verify in browser: full flow category → item → modifiers → review, price updates on tier change, reset works

## 10. Pixi.js Visual Layer

- [ ] 10.1 Create src/pixi/app.ts — lazy singleton PixiApp, canvas with position fixed behind DOM, resize handler, fade-in after first category-select render
- [ ] 10.2 Create src/pixi/blobs.ts — 3-5 pastel background blobs at ~0.15 opacity, sine-wave drift/scale morphing on ticker
- [ ] 10.3 Create src/pixi/particles.ts — burst of 12-20 soft circles from element center on selection events, fade over 0.6s
- [ ] 10.4 Create src/pixi/transitions.ts — radial ripple effect on step changes, expand from center over 0.5s
- [ ] 10.5 Wire Pixi event listener in main.ts dispatch — emit step-change and selection events to Pixi layer

## 11. Polish — Animations, Texture, Responsive

- [ ] 11.1 Apply spring transitions to all Cards and Chips (transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1))
- [ ] 11.2 Add fade-slide-in CSS transition on step content changes (opacity + translateX)
- [ ] 11.3 Verify fluid responsive layout: 320px single column, 768px+ 2-column grid, all via clamp() — no @media
- [ ] 11.4 Verify all tokens are used, zero hardcoded colors/sizes in component SCSS

## 12. E2E Tests

- [ ] 12.1 Create e2e/configurator.spec.ts — Playwright test: load app → verify categories shown → click category → verify items → click noodle item → verify modifier chips → select modifiers → continue → verify review with correct name, price, modifiers, allergens → click reset → back at categories
- [ ] 12.2 Create e2e/error-handling.spec.ts — mock API failure → verify error message and "Try Again" button → mock success on retry → verify categories load
- [ ] 12.3 Verify `npm run test:e2e` passes all E2E tests
