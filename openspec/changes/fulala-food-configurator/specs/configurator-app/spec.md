## ADDED Requirements

### Requirement: Vite entry point with HTML shell
The system SHALL provide an `index.html` with a `<div id="app">` mount point and a `<script type="module" src="/src/main.ts">` entry. Vite SHALL be configured with SCSS support and TypeScript.

#### Scenario: Dev server starts
- **WHEN** `npm run dev` is executed
- **THEN** Vite SHALL start a dev server serving the app at `localhost:5173` with hot module reload

#### Scenario: Production build
- **WHEN** `npm run build` is executed
- **THEN** Vite SHALL produce a `dist/` directory with hashed assets, tree-shaken Pixi.js, and compiled SCSS

### Requirement: App shell wires state machine to UI
The `main.ts` entry SHALL create the state machine, fetch menu data, and render the correct step component based on the current state. When state changes, the UI SHALL re-render the active step.

#### Scenario: App boot sequence
- **WHEN** `main.ts` executes
- **THEN** it SHALL: (1) initialize state as `loading`, (2) call `fetchFullMenu()`, (3) dispatch `DATA_LOADED` with the result, (4) render `CategorySelect` into `#app`

#### Scenario: State change triggers re-render
- **WHEN** the state machine transitions to a new step
- **THEN** the `#app` container SHALL be cleared and the new step component SHALL be rendered into it

### Requirement: Dispatch function bridges UI to state machine
The system SHALL expose a `dispatch(action: Action)` function that components call. Dispatch SHALL run the transition, update state, re-render the UI, and notify the Pixi layer.

#### Scenario: Component dispatches action
- **WHEN** a CategorySelect card calls `dispatch({ type: 'SELECT_CATEGORY', categoryId })`
- **THEN** the state machine SHALL transition, the UI SHALL re-render to `ItemSelect`, and the Pixi layer SHALL receive a `'step-change'` event

### Requirement: Pixi layer integration
The app shell SHALL lazily initialize the Pixi layer after first render. It SHALL pass state change events to Pixi for visual feedback (particles, transitions).

#### Scenario: Pixi receives step events
- **WHEN** the state transitions from `category-select` to `item-select`
- **THEN** the Pixi layer SHALL receive an event with `{ from: 'category-select', to: 'item-select' }` and trigger its transition animation

### Requirement: Error boundary
The system SHALL catch fetch errors and render a friendly error state with a "Try Again" button that re-fetches the menu.

#### Scenario: API fetch fails
- **WHEN** `fetchFullMenu()` throws an `ApiError`
- **THEN** the UI SHALL display "Couldn't load the menu" with a "Try Again" button

#### Scenario: Retry succeeds
- **WHEN** user clicks "Try Again" and the fetch succeeds
- **THEN** the state SHALL transition to `category-select` with the loaded data

### Requirement: Test infrastructure
The system SHALL include Vitest for unit tests and Playwright for E2E tests. `npm test` SHALL run unit tests. `npm run test:e2e` SHALL run Playwright against the dev server.

#### Scenario: Unit test suite runs
- **WHEN** `npm test` is executed
- **THEN** Vitest SHALL run all `*.test.ts` files and report results

#### Scenario: E2E test flow
- **WHEN** `npm run test:e2e` is executed
- **THEN** Playwright SHALL launch a browser, navigate to the dev server, and verify the full configurator flow: load → select category → select item → configure modifiers → review
