## ADDED Requirements

### Requirement: Finite state machine with typed states
The system SHALL implement a pure function `transition(state: State, action: Action): State` that drives the configurator through steps: `loading` → `category-select` → `item-select` → `modifier-config` → `review`. Each state SHALL carry the data needed to render that step.

#### Scenario: Initial state is loading
- **WHEN** the app starts
- **THEN** the initial state SHALL be `{ step: 'loading' }`

#### Scenario: Transition from loading to category-select
- **WHEN** the state is `loading` and action `{ type: 'DATA_LOADED', categories: Category[] }` is dispatched
- **THEN** the new state SHALL be `{ step: 'category-select', categories }` containing the loaded categories

### Requirement: Category selection narrows to items
The system SHALL transition from `category-select` to `item-select` when a category is chosen, filtering items to only those in the selected category that are available.

#### Scenario: Select a category
- **WHEN** state is `category-select` and action `{ type: 'SELECT_CATEGORY', categoryId }` is dispatched
- **THEN** state SHALL become `{ step: 'item-select', category, items }` where `items` contains only available items from that category

#### Scenario: Category with no available items
- **WHEN** a category is selected that has zero available items
- **THEN** state SHALL become `item-select` with an empty `items` array (UI handles the empty state)

### Requirement: Item selection enters modifier configuration
The system SHALL transition from `item-select` to `modifier-config` when an item is chosen. If the item has no modifiers, it SHALL skip directly to `review`.

#### Scenario: Select item with modifiers
- **WHEN** state is `item-select` and action `{ type: 'SELECT_ITEM', item }` is dispatched for an item that has `modifiers` defined
- **THEN** state SHALL become `{ step: 'modifier-config', item, modifiers: {} }` with empty modifier selections

#### Scenario: Select item without modifiers
- **WHEN** action `SELECT_ITEM` is dispatched for an item with no `modifiers` field (e.g., a dumpling)
- **THEN** state SHALL skip to `{ step: 'review', item, modifiers: {}, tier: defaultTier }` using the item's base price tier

### Requirement: Modifier configuration collects choices
The system SHALL allow setting individual modifier values (noodleType, spiceLevel, brothType, temperature) one at a time, accumulating them in the state.

#### Scenario: Set a modifier value
- **WHEN** state is `modifier-config` and action `{ type: 'SET_MODIFIER', key: 'spiceLevel', value: 'hot' }` is dispatched
- **THEN** state SHALL update `modifiers.spiceLevel` to `'hot'` while preserving other modifier selections

#### Scenario: Confirm modifiers advances to review
- **WHEN** state is `modifier-config` and action `{ type: 'CONFIRM_MODIFIERS' }` is dispatched
- **THEN** state SHALL become `{ step: 'review', item, modifiers, tier: defaultTier }`

### Requirement: Price tier selection in review
The system SHALL allow selecting a price tier when the item has `priceTiers`. The default tier SHALL be the item's base `quantity`/`price`.

#### Scenario: Select a different tier
- **WHEN** state is `review` and action `{ type: 'SELECT_TIER', tier: { quantity: '12ks', price: 378 } }` is dispatched
- **THEN** state SHALL update `tier` to the selected price tier

#### Scenario: Item without price tiers
- **WHEN** an item with no `priceTiers` reaches review
- **THEN** the tier SHALL be `{ quantity: item.quantity ?? '1', price: item.price }`

### Requirement: Back navigation via state stack
The system SHALL maintain a history stack. The `BACK` action SHALL pop to the previous state, preserving earlier selections.

#### Scenario: Go back from modifier-config to item-select
- **WHEN** state is `modifier-config` and action `{ type: 'BACK' }` is dispatched
- **THEN** state SHALL revert to the previous `item-select` state with the same category and items

#### Scenario: Go back from category-select (no-op)
- **WHEN** state is `category-select` and `BACK` is dispatched
- **THEN** state SHALL remain `category-select` (cannot go back past the root)

### Requirement: Reset returns to category selection
The system SHALL support a `RESET` action that clears all selections and returns to `category-select`.

#### Scenario: Reset from any step
- **WHEN** action `{ type: 'RESET' }` is dispatched from any state except `loading`
- **THEN** state SHALL return to `{ step: 'category-select', categories }` with the original loaded categories
