## ADDED Requirements

### Requirement: Fetch full menu from Convex HTTP API
The system SHALL fetch the complete menu (categories + items) by POSTing to `{VITE_CONVEX_URL}/api/query` with path `menu:getFullMenu` and empty args. The response SHALL be parsed into typed `Category[]` and `MenuItem[]` models.

#### Scenario: Successful full menu fetch
- **WHEN** the client calls `fetchFullMenu()`
- **THEN** it SHALL POST `{"path": "menu:getFullMenu", "args": {}}` to the Convex endpoint and return a `FullMenu` object containing `categories: Category[]` each with nested `items: MenuItem[]`

#### Scenario: Network failure
- **WHEN** the fetch request fails or returns a non-200 status
- **THEN** the client SHALL throw a typed `ApiError` with the status code and message, never silently swallow errors

### Requirement: Typed menu data models
The system SHALL define TypeScript interfaces matching the Convex schema shapes: `Category` (name, displayName, displayNameLocal, sortOrder), `MenuItem` (name, nameLocal, nameChinese, description, price, quantity, priceTiers, allergenNumbers, allergenCodes, modifiers, dietaryTags, isAvailable, isFeatured, isSweet, isGlutenFree, imageUrl, itemCode).

#### Scenario: Category type shape
- **WHEN** a raw Convex category response is parsed
- **THEN** the resulting `Category` object SHALL contain `_id: string`, `name: string`, `displayName: string`, `sortOrder: number`, and optional `displayNameLocal: string`

#### Scenario: MenuItem type with modifiers
- **WHEN** a raw Convex menu item with modifiers is parsed
- **THEN** the resulting `MenuItem` object SHALL contain typed `modifiers` with optional arrays for `noodleType`, `temperature`, `spiceLevel`, `brothType`, and `fryingDegree`

#### Scenario: MenuItem type with price tiers
- **WHEN** a raw Convex menu item with priceTiers is parsed
- **THEN** the resulting `MenuItem` object SHALL contain `priceTiers: PriceTier[]` where each `PriceTier` has `quantity: string` and `price: number`

### Requirement: Contract-tested API parsing
The system SHALL include Vitest tests that parse snapshot fixtures (captured from real curl responses) through the client's parsing logic, asserting correct type mapping.

#### Scenario: Parse fixture matches expected shape
- **WHEN** a JSON fixture captured from `curl POST menu:getFullMenu` is passed to the parse function
- **THEN** the output SHALL match the expected typed `FullMenu` structure with all fields correctly mapped

#### Scenario: Fixture contains items with all modifier types
- **WHEN** the fixture includes a noodle soup item with `modifiers.noodleType`, `modifiers.spiceLevel`, `modifiers.brothType`
- **THEN** all modifier arrays SHALL be parsed as `string[]` and accessible on the typed `MenuItem`

### Requirement: Configurable API base URL
The system SHALL read the Convex deployment URL from `import.meta.env.VITE_CONVEX_URL` at build time. No hardcoded URLs.

#### Scenario: URL from env var
- **WHEN** `VITE_CONVEX_URL` is set to `https://example.convex.cloud`
- **THEN** the client SHALL POST to `https://example.convex.cloud/api/query`

#### Scenario: Missing env var
- **WHEN** `VITE_CONVEX_URL` is not set
- **THEN** the client SHALL throw a descriptive error at initialization, not at first fetch
