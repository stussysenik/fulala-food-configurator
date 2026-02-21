## ADDED Requirements

### Requirement: Pixi.js canvas positioned behind DOM
The system SHALL create a single Pixi.js Application with a `<canvas>` element positioned fixed behind the DOM UI layer (`z-index: -1`). The canvas SHALL fill the viewport and resize with the window.

#### Scenario: Canvas mounts behind UI
- **WHEN** the app initializes
- **THEN** a `<canvas>` element SHALL be appended to the body with `position: fixed; inset: 0; z-index: -1; pointer-events: none`

#### Scenario: Canvas resizes with viewport
- **WHEN** the window is resized
- **THEN** the Pixi renderer SHALL resize to match `window.innerWidth` and `window.innerHeight`

### Requirement: Particle burst on selection
The system SHALL emit a burst of soft, colored particles (bubblegum palette) from the position of a selected element when a `SELECT_CATEGORY`, `SELECT_ITEM`, or Chip selection occurs.

#### Scenario: Category selection triggers particles
- **WHEN** a category Card is tapped
- **THEN** 12-20 soft circle particles SHALL burst outward from the card's center, fade over 0.6s, and use colors from the bubblegum palette

#### Scenario: Particles are non-interactive
- **WHEN** particles are animating
- **THEN** they SHALL have `pointer-events: none` on the canvas and SHALL NOT block DOM interactions

### Requirement: Squishy background blobs
The system SHALL render 3-5 large, slow-moving organic blob shapes in the canvas background. Blobs SHALL use the pastel bubblegum palette with low opacity and morph subtly over time.

#### Scenario: Blobs visible on load
- **WHEN** the app loads and Pixi initializes
- **THEN** 3-5 blobs SHALL be visible in the background, each a different pastel color at ~0.15 opacity

#### Scenario: Blobs morph continuously
- **WHEN** the Pixi ticker runs
- **THEN** blobs SHALL slowly scale and drift using sine-wave motion, creating an organic "lava lamp" effect

### Requirement: Step transition animation
The system SHALL trigger a visual wash/ripple effect on the canvas when the configurator transitions between steps.

#### Scenario: Step change ripple
- **WHEN** the FSM transitions from one step to another
- **THEN** a radial gradient ripple SHALL expand from the center of the canvas over 0.5s, then fade — signaling the context change

### Requirement: Lazy initialization
The Pixi layer SHALL NOT block first paint. It SHALL initialize after the DOM UI has rendered and the first `category-select` state is active.

#### Scenario: First paint without Pixi
- **WHEN** the app starts
- **THEN** the DOM UI SHALL render the loading/category screen before the Pixi canvas initializes

#### Scenario: Pixi loads after first interaction
- **WHEN** the first `category-select` state is rendered
- **THEN** the Pixi Application SHALL be created asynchronously and the canvas SHALL fade in
