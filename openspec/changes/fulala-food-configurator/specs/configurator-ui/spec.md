## ADDED Requirements

### Requirement: Design token system via SCSS custom properties
The system SHALL define a `_tokens.scss` file exporting CSS custom properties for the bubblegum/playdoh palette, spring animation durations, border radii, spacing scale, and fluid typography. All components SHALL reference tokens, never hardcoded values.

#### Scenario: Token file defines core palette
- **WHEN** `_tokens.scss` is loaded
- **THEN** the `:root` SHALL contain `--color-bubblegum`, `--color-playdoh`, `--color-cream`, `--color-text`, `--color-accent` (Fulala red), `--color-price` (green), `--spring-duration`, `--spring-bounce`, `--radius-squishy`, `--radius-pill`

#### Scenario: Components use tokens exclusively
- **WHEN** any component SCSS module is inspected
- **THEN** it SHALL reference `var(--token-name)` for colors, spacing, radii, and animation timing — zero hardcoded color or size values

### Requirement: Card atom component
The system SHALL provide a `Card` component that renders a squishy, elevated container with bubblegum border-radius, subtle shadow, and a spring scale animation on hover/tap.

#### Scenario: Card renders with tactile styling
- **WHEN** a Card is rendered
- **THEN** it SHALL have `border-radius: var(--radius-squishy)`, a soft `box-shadow`, and `transition: transform var(--spring-duration) var(--spring-bounce)`

#### Scenario: Card hover squish
- **WHEN** a Card is hovered
- **THEN** it SHALL scale to `1.03` with the spring easing, creating a squishy "press into playdoh" feel

### Requirement: Chip atom component
The system SHALL provide a `Chip` component for selectable options (modifiers, tiers). Chips SHALL have pill shape, toggle between selected/unselected states, and bounce on selection.

#### Scenario: Chip toggle
- **WHEN** a Chip is clicked
- **THEN** it SHALL toggle its `aria-pressed` attribute and apply the selected style (filled background, bounce keyframe)

#### Scenario: Chip displays modifier value
- **WHEN** a Chip is rendered with value `"hand-pulled"`
- **THEN** it SHALL display the text "hand-pulled" in a pill-shaped container

### Requirement: Badge atom component
The system SHALL provide a `Badge` component for allergen numbers and dietary tags. Badges SHALL be small, circular or rounded, color-coded by type.

#### Scenario: Allergen badge
- **WHEN** a Badge is rendered with allergen number `1`
- **THEN** it SHALL display "1" in a small circle with the allergen color scheme

#### Scenario: Dietary tag badge
- **WHEN** a Badge is rendered with tag `"gluten-free"`
- **THEN** it SHALL display "GF" in a rounded badge with a green accent

### Requirement: CategorySelect step component
The system SHALL render a grid of Cards, one per category, showing `displayName` and item count. Tapping a card SHALL dispatch `SELECT_CATEGORY`.

#### Scenario: Render category grid
- **WHEN** state is `category-select` with 2 categories
- **THEN** the UI SHALL display 2 Cards in a responsive grid, each showing the category's `displayName`

#### Scenario: Tap a category card
- **WHEN** user taps a category Card
- **THEN** the `SELECT_CATEGORY` action SHALL be dispatched with that category's `_id`

### Requirement: ItemSelect step component
The system SHALL render a list of Cards for available items in the selected category. Each card shows item name, Chinese name, description, price, and featured/sweet badges.

#### Scenario: Render item list
- **WHEN** state is `item-select` with 3 items
- **THEN** the UI SHALL display 3 item Cards showing `name`, `nameChinese`, `price` formatted in CZK, and a featured star if `isFeatured`

#### Scenario: Tap an item card
- **WHEN** user taps an item Card
- **THEN** the `SELECT_ITEM` action SHALL be dispatched with that `MenuItem`

### Requirement: ModifierConfig step component
The system SHALL render a group of Chip selectors for each modifier type available on the selected item. Only modifier keys present in `item.modifiers` SHALL be rendered.

#### Scenario: Render noodle type chips
- **WHEN** item has `modifiers.noodleType: ["thin", "flat", "thick", "hand-pulled"]`
- **THEN** the UI SHALL render 4 Chips under a "Noodle Type" heading

#### Scenario: Select spice level
- **WHEN** user taps the "hot" Chip under "Spice Level"
- **THEN** `SET_MODIFIER` with `key: 'spiceLevel', value: 'hot'` SHALL be dispatched

### Requirement: Review step component
The system SHALL render a summary card showing the configured item: name, Chinese name, selected modifiers as Chips, allergen Badges, dietary tag Badges, and the selected price tier. A "Start Over" button SHALL dispatch `RESET`.

#### Scenario: Review displays full configuration
- **WHEN** state is `review` with item "Beef Brisket Noodles", modifiers `{ noodleType: 'hand-pulled', spiceLevel: 'hot' }`, tier `{ quantity: '1', price: 319 }`
- **THEN** the UI SHALL show the item name, Chinese name, "hand-pulled" and "hot" as Chips, allergen badges for numbers [1, 6], and price "319 Kč"

#### Scenario: Change price tier in review
- **WHEN** the item has `priceTiers` and user taps a different tier Chip
- **THEN** `SELECT_TIER` SHALL be dispatched and the displayed price SHALL update

### Requirement: Progress indicator
The system SHALL render a step indicator showing the current position in the flow (1. Category → 2. Item → 3. Configure → 4. Review). Completed steps SHALL have a filled appearance.

#### Scenario: Show progress at modifier step
- **WHEN** state is `modifier-config`
- **THEN** the progress indicator SHALL highlight steps 1, 2, 3 as reached and step 4 as upcoming

### Requirement: Spring and bounce CSS animations
The system SHALL use one-liner CSS transitions and keyframes for all interactions: `transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)` for spring, a `@keyframes bounce` for selection feedback. No JavaScript animation libraries.

#### Scenario: Selection bounce
- **WHEN** a Chip or Card is selected
- **THEN** a CSS `bounce` keyframe SHALL play (scale 1 → 1.15 → 0.95 → 1) over `var(--spring-duration)`

#### Scenario: Step transition
- **WHEN** the configurator advances to the next step
- **THEN** the new step content SHALL fade-slide in from the right using a CSS transition on `opacity` and `transform: translateX()`

### Requirement: Responsive mobile-first layout
The system SHALL use `clamp()` for fluid typography and spacing. Cards SHALL stack vertically on narrow viewports and form a grid on wider ones. No `@media` breakpoints — fluid only.

#### Scenario: Narrow viewport stacks cards
- **WHEN** viewport width is 320px
- **THEN** category Cards SHALL display in a single column, full-width

#### Scenario: Wide viewport grids cards
- **WHEN** viewport width is 768px+
- **THEN** category Cards SHALL display in a 2-column grid with gap
