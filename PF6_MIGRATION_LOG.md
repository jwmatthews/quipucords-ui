# PatternFly 6 Migration Log

## Build Errors

### 1. viewLayoutToolbar.tsx (lines 87-88)
**Error:**
```
TS2322: Type '"alignRight"' is not assignable to type '"alignEnd" | "alignStart" | "alignCenter" | undefined'.
TS2322: Type '"spacerNone"' is not assignable to type '"gapNone" | ... | undefined'.
TS2322: Type '"spacerMd"' is not assignable to type '"gapNone" | ... | undefined'.
```
**Problem:** PF6 renamed Flex/ToolbarGroup alignment and spacer props.
**Fix:** `alignRight` -> `alignEnd`, `spacerNone` -> `gapNone`, `spacerMd` -> `gapMd`

### 2. MultiselectFilterControl.tsx (lines 4-8)
**Error:**
```
TS2305: Module '"@patternfly/react-core/deprecated"' has no exported member 'Select'.
TS2305: ... 'SelectOption', 'SelectOptionObject', 'SelectVariant', 'SelectProps'.
```
**Problem:** Old deprecated Select components were completely removed in PF6.
**Fix:** Rewrote component to use PF6's new Menu-based Select composition pattern with MenuToggle, SelectList, SelectOption, and inline search via SearchInput.

### 3. SelectFilterControl.tsx (line 3)
**Error:**
```
TS2305: Module '"@patternfly/react-core/deprecated"' has no exported member 'Select'.
TS2305: ... 'SelectOption', 'SelectOptionObject'.
```
**Problem:** Same as #2 - old deprecated Select removed in PF6.
**Fix:** Rewrote component to use PF6's new Menu-based Select with MenuToggle, SelectList, SelectOption.

### 4. viewCredentialsList.tsx (lines 22-23, 336, 362)
**Error:**
```
TS2305: Module '"@patternfly/react-core"' has no exported member 'EmptyStateHeader'.
TS2724: ... has no exported member named 'EmptyStateIcon'. Did you mean 'EmptyState'?
TS2322: Property 'actions' does not exist on type ... Did you mean 'action'?
```
**Problem:** EmptyStateHeader/EmptyStateIcon removed in PF6 (props promoted to EmptyState). Modal `actions` prop removed.
**Fix:** Used EmptyState's direct `titleText`, `headingLevel`, `icon` props. Replaced Modal `actions` with ModalFooter children.

### 5. showScansModal.tsx (lines 7-8)
**Error:**
```
TS2305: Module '"@patternfly/react-core"' has no exported member 'EmptyStateHeader'.
TS2724: ... has no exported member named 'EmptyStateIcon'. Did you mean 'EmptyState'?
```
**Problem:** EmptyStateHeader/EmptyStateIcon removed in PF6.
**Fix:** Used EmptyState direct props. Rendered actions via ModalFooter instead of Modal actions prop.

### 6. viewScansList.tsx (lines 23-24, 309, 372)
**Error:**
```
TS2305: ... 'EmptyStateHeader'.
TS2724: ... 'EmptyStateIcon'.
TS2322: Property 'actions' does not exist ... Did you mean 'action'?
```
**Problem:** Same EmptyState + Modal changes as #4.
**Fix:** Same approach - EmptyState direct props, ModalFooter for actions.

### 7. showSourceConnectionsModal.tsx (line 49)
**Error:**
```
TS2322: Property 'actions' does not exist on type ... Did you mean 'action'?
```
**Problem:** Modal `actions` prop removed in PF6.
**Fix:** Replaced Modal `actions` with ModalFooter children.

### 8. viewSourcesList.tsx (lines 22-23, 428, 460)
**Error:**
```
TS2305: ... 'EmptyStateHeader'.
TS2724: ... 'EmptyStateIcon'.
TS2322: Property 'actions' does not exist ... Did you mean 'action'?
```
**Problem:** Same EmptyState + Modal changes.
**Fix:** Same approach - EmptyState direct props, ModalFooter for actions.

## Runtime / Functional Fixes (Not Build Errors)

### 9. Modal `title` prop no longer renders visible heading
**Problem:** In PF6, the Modal `title` prop only sets an HTML `title` attribute (tooltip) on the dialog element. It no longer renders a visible `<h1>` heading. This affected all modals across the app.
**Files:** `addCredentialModal.tsx`, `viewCredentialsList.tsx`, `showScansModal.tsx`, `viewScansList.tsx`, `showSourceConnectionsModal.tsx`, `viewSourcesList.tsx`, `addSourceModal.tsx`, `addSourcesScanModal.tsx`
**Fix:** Replaced `title` prop on Modal with `<ModalHeader title="..." />` as a child component. Imported `ModalHeader` from `@patternfly/react-core`.

### 10. Dropdown items missing DropdownList wrapper
**Problem:** In PF6, `DropdownItem` children must be wrapped in `<DropdownList>` for the menu to render correctly.
**File:** `viewLayoutToolbar.tsx`
**Fix:** Wrapped all `DropdownItem` elements in `<DropdownList>`. Imported `DropdownList` from `@patternfly/react-core`.

### 11. MenuToggle OUIA IDs not rendering with `data-ouia-component-id`
**Problem:** In PF6, `MenuToggle` uses `useOUIAProps` internally which auto-generates `data-ouia-component-id` values, overriding custom `data-ouia-component-id` HTML attributes passed as props.
**File:** `viewLayoutToolbar.tsx`
**Fix:** Changed `data-ouia-component-id="..."` to PF6's `ouiaId="..."` prop on all MenuToggle components.

## Lint Failures (`npm run test:ci-lint`)

### L1. Prettier formatting violations on edited files
**Error (13 errors across 7 files):**
```
prettier/prettier — Replace `...` with multiline formatting
```
**Problem:** Several of the migration edits (EmptyState prop consolidation, Modal prop removal) produced lines that violated the project's prettier configuration. For example, `<EmptyState headingLevel="h4" titleText={...} icon={PlusCircleIcon}>` on a single line exceeded the line-length rule, and `<Modal variant={...} isOpen={...} onClose={...}>` needed reformatting after the `title` prop was removed.
**Files:** `addCredentialModal.tsx`, `viewCredentialsList.tsx`, `showScansModal.tsx`, `viewScansList.tsx`, `addSourceModal.tsx`, `viewSourcesList.tsx`, `notFound.tsx` (pre-existing from prior PF6 migration), `showAggregateReportModal.tsx` (pre-existing)
**Fix:** Ran `npm run test:lint-fix` to auto-format all files to match prettier rules.

### L2. Unused imports in viewLayoutToolbar.tsx
**Error:**
```
@typescript-eslint/no-unused-vars: 'ToolbarExpandIconWrapper' is defined but never used
@typescript-eslint/no-unused-vars: 'ToolbarToggleGroup' is defined but never used
```
**Problem:** After the migration edits, `ToolbarExpandIconWrapper` and `ToolbarToggleGroup` were no longer used in the file but were still imported.
**File:** `src/components/viewLayout/viewLayoutToolbar.tsx`
**Fix:** Removed the two unused imports from the `@patternfly/react-core` import block.

## Test Failures

### T1. Stale unit test snapshots (pf-v5 → pf-v6 CSS classes, changed component props)
**Problem:** PF6 changed CSS class prefixes from `pf-v5-` to `pf-v6-` and modified default prop values on components like Modal (removed `actions`, `aria-describedby`, `aria-label`, `aria-labelledby`, `className`, `hasNoBodyWrapper`, `showClose`, `titleIconVariant`, `titleLabel`), EmptyState (promotes header/icon props), etc. Snapshot files no longer matched the PF6 component output.
**Files:** 13 test suites with snapshot updates: `aboutModal.test.tsx`, `actionMenu.test.tsx`, `addCredentialModal.test.tsx`, `addSourceModal.test.tsx`, `addSourcesScanModal.test.tsx`, `contextIcon.test.tsx`, `errorMessage.test.tsx`, `ExtendedButton.test.tsx`, `notFound.test.tsx`, `showAggregateReportModal.test.tsx`, `showScansModal.test.tsx`, `showSourceConnectionsModal.test.tsx`, `simpleDropdown.test.tsx`, `viewLayout.test.tsx`, `viewLayoutNavGroup.test.tsx`, `viewLayoutToolbar.test.tsx`
**Fix:** Ran `jest --updateSnapshot` to regenerate all snapshots with PF6 output.

### T2. Modal title text queries failing (`screen.getByText`)
**Error:**
```
TestingLibraryElementError: Unable to find an element with the text: /Add\sCredential:\snetwork/i
TestingLibraryElementError: Unable to find an element with the text: /Lorem ipsum/
```
**Problem:** Tests using `screen.getByText(/title pattern/)` for Modal titles failed because PF6's Modal no longer renders the `title` prop as a visible `<h1>` heading element — it only sets an HTML `title` attribute (tooltip) on the dialog container div. The text is not in the DOM as visible content, so `getByText` can't find it.
**Files:** `addCredentialModal.test.tsx`, `showScansModal.test.tsx`
**Fix:** Fixed by the ModalHeader migration (see runtime fix #9) which restored visible title headings as `<h1>` elements. No test code changes needed — the component fix made the existing test queries work again.

### T3. Toolbar dropdown interaction tests failing
**Error:**
```
TestingLibraryElementError: Unable to find an element with the text: /About/
TestingLibraryElementError: Unable to find an element with the text: /Logout/
Unable to fire a "click" event - please provide a DOM element.
```
**Problem:** Three separate issues combined:

**(a) PF6 Dropdown Popper portal rendering in JSDOM:** PF6's Dropdown renders menu content via a Popper component that portals items to `document.body`. When using `userEvent.click()` to open the toggle, the Dropdown's internal `window.addEventListener('click', handleClick)` handler (in `Dropdown.js`) fires during the same event propagation after React flushes the state update synchronously. This created a race condition where the "click outside" handler detected the toggle click as external and immediately closed the menu. Using `fireEvent.click()` wrapped in `act()` avoids this by giving React and the Popper proper control over the render cycle.

**(b) OUIA IDs auto-generated instead of custom values:** In PF6, `MenuToggle` internally calls `useOUIAProps()` which generates `data-ouia-component-id` attributes like `"OUIA-Generated-MenuToggle-plain-8"`. When `data-ouia-component-id` was passed as a regular HTML data attribute (e.g., `data-ouia-component-id="user_dropdown_button"`), PF6's OUIA system overwrote it with the auto-generated value. This caused `document.querySelector('button[data-ouia-component-id="user_dropdown_button"]')` to return `null`. The correct approach in PF6 is to use the `ouiaId` prop (see runtime fix #11).

**(c) Duplicate OUIA IDs across toggles:** Both the kebab dropdown and user dropdown used the same `data-ouia-component-id="user_dropdown_button"`, which could cause PF6's OUIA deduplication to override both with generated IDs. The user dropdown toggle was changed to use a content-based selector (`screen.getByText('Dolor sit')` to find the username text, then `.closest('button')`) which is more resilient.

**File:** `src/components/viewLayout/__tests__/viewLayoutToolbarInteractions.test.tsx`
**Fix:**
- Changed toggle clicks from `userEvent.click()` to `fireEvent.click()` wrapped in `act()` for PF6 Popper compatibility
- Added `fireEvent` import from `@testing-library/react`
- Used `document.querySelector('[data-ouia-component-id="help_menu_toggle"]')` for the help toggle (works after the `ouiaId` fix in #11)
- Used `screen.getByText('Dolor sit').closest('button')` for the user dropdown toggle (content-based selector)
- Added null-check assertions (`expect(toggle).not.toBeNull()`) before clicking

### T4. Stale integration test snapshots (line numbers and dist output)
**Error:**
```
Snapshot name: `General code checks should only have specific console.[warn|log|info|error] methods: console methods 1`
  - "views/credentials/viewCredentialsList.tsx:399:  console.error(err);"
  + "views/credentials/viewCredentialsList.tsx:394:  console.error(err);"

Snapshot name: `Distribution should have specific output: dist-output 1`
  (font file list differences)
```
**Problem:** Two integration test snapshots in `tests/` (not `src/`) were stale:
- `tests/code.test.ts`: Scans source files for `console.*` calls and snapshots their file:line locations. The migration changes shifted line numbers in several files (e.g., removing `EmptyStateHeader`/`EmptyStateIcon` imports saved lines, adding `ModalHeader`/`ModalFooter` added lines).
- `tests/dist.test.ts`: Snapshots the list of files in the production build output. PF6's font file hashes changed from PF5.

**Files:** `tests/code.test.ts` (snapshot only), `tests/dist.test.ts` (snapshot only)
**Fix:** Ran `jest --roots=./tests -u` to update the integration test snapshots. No test logic changes needed.

## Summary of All Changed Files

| File | Changes |
|------|---------|
| **Source files** | |
| `src/components/viewLayout/viewLayoutToolbar.tsx` | `alignRight`→`alignEnd`, `spacerNone`→`gapNone`, `spacerMd`→`gapMd`; added `DropdownList` wrapper around `DropdownItem` children; `data-ouia-component-id`→`ouiaId` on MenuToggle; removed unused `ToolbarExpandIconWrapper` and `ToolbarToggleGroup` imports |
| `src/vendor/.../MultiselectFilterControl.tsx` | Complete rewrite — replaced PF5 deprecated `Select`/`SelectOption`/`SelectOptionObject`/`SelectVariant`/`SelectProps` with PF6 Menu-based `Select`+`MenuToggle`+`SelectList`+`SelectOption`+`MenuSearch`+`SearchInput` |
| `src/vendor/.../SelectFilterControl.tsx` | Complete rewrite — replaced PF5 deprecated `Select`/`SelectOption`/`SelectOptionObject` with PF6 `Select`+`MenuToggle`+`SelectList`+`SelectOption` |
| `src/views/credentials/viewCredentialsList.tsx` | Removed `EmptyStateHeader`/`EmptyStateIcon` imports; used EmptyState direct `titleText`/`headingLevel`/`icon` props; replaced Modal `actions` prop with `ModalFooter` children; replaced Modal `title` prop with `ModalHeader` child; added `ModalFooter`/`ModalHeader` imports |
| `src/views/credentials/addCredentialModal.tsx` | Replaced Modal `title` prop with `ModalHeader` child; added `ModalHeader` import |
| `src/views/scans/showScansModal.tsx` | Removed `EmptyStateHeader`/`EmptyStateIcon` imports; used EmptyState direct props; replaced Modal `actions` spreading with `ModalFooter` child; replaced Modal `title` prop with `ModalHeader` child; added `ModalFooter`/`ModalHeader` imports |
| `src/views/scans/viewScansList.tsx` | Removed `EmptyStateHeader`/`EmptyStateIcon` imports; used EmptyState direct props; replaced Modal `actions` with `ModalFooter` children; replaced Modal `title` prop with `ModalHeader` child; added `ModalFooter`/`ModalHeader` imports |
| `src/views/sources/showSourceConnectionsModal.tsx` | Replaced Modal `actions` prop with `ModalFooter` child; replaced Modal `title` prop with `ModalHeader` child; added `ModalFooter`/`ModalHeader` imports |
| `src/views/sources/viewSourcesList.tsx` | Removed `EmptyStateHeader`/`EmptyStateIcon` imports; used EmptyState direct props; replaced Modal `actions` with `ModalFooter` children; replaced Modal `title` prop with `ModalHeader` child; added `ModalFooter`/`ModalHeader` imports |
| `src/views/sources/addSourceModal.tsx` | Replaced Modal `title` prop with `ModalHeader` child; added `ModalHeader` import |
| `src/views/sources/addSourcesScanModal.tsx` | Replaced Modal `title` prop with `ModalHeader` child; added `ModalHeader` import |
| `src/views/scans/showAggregateReportModal.tsx` | (no changes needed, already migrated) |
| **Test files** | |
| `src/components/viewLayout/__tests__/viewLayoutToolbarInteractions.test.tsx` | Added `fireEvent` import; changed toggle clicks from `userEvent.click()` to `fireEvent.click()` wrapped in `act()` for PF6 Popper compatibility; changed user dropdown selector from OUIA ID to content-based (`screen.getByText` + `.closest('button')`); added null-check assertions |
| 16 `__tests__/*.snap` files under `src/` | Snapshot updates for PF6 CSS class/prop changes |
| `tests/__snapshots__/code.test.ts.snap` | Updated console.error line number references |
| `tests/__snapshots__/dist.test.ts.snap` | Updated dist file listing (font hashes changed) |
