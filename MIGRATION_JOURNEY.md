# PatternFly 5 → 6 Migration Journey

## Overview
Migration of quipucords-ui from PatternFly 5.3.x to PatternFly 6.4.x.

## Pre-Migration State
| Package | Version |
|---------|---------|
| `@patternfly/patternfly` | 5.3.1 |
| `@patternfly/react-core` | 5.3.4 |
| `@patternfly/react-icons` | 5.3.2 |
| `@patternfly/react-styles` | 5.3.1 |
| `@patternfly/react-table` | 5.3.4 |

- Build: ✅ passing
- Tests: ✅ 262 tests passing

## Post-Migration State
| Package | Version |
|---------|---------|
| `@patternfly/patternfly` | ^6.4.0 |
| `@patternfly/react-core` | ^6.4.3 |
| `@patternfly/react-icons` | ^6.4.0 |
| `@patternfly/react-styles` | ^6.4.0 |
| `@patternfly/react-table` | ^6.4.3 |
| `@patternfly/react-tokens` | ^6.4.0 (new) |

- Build: ✅ passing
- Lint: ✅ passing (0 errors, only pre-existing warnings)
- TypeScript: ✅ passing
- Unit Tests: ✅ 262 tests passing, 33 suites
- Integration Tests: ✅ 3 tests passing, 2 suites

---

## Phase 1: Automated Codemods

Ran `npx @patternfly/pf-codemods@latest --v6 --fix ./src`

### Changes applied automatically (75 fixes):
1. **Modal → deprecated path**: All `Modal`/`ModalVariant` imports moved to `@patternfly/react-core/deprecated`
   - `addCredentialModal.tsx`, `viewCredentialsList.tsx`, `viewScansList.tsx`, `showAggregateReportModal.tsx`, `showScansModal.tsx`, `addSourceModal.tsx`, `addSourcesScanModal.tsx`, `showSourceConnectionsModal.tsx`, `viewSourcesList.tsx`

2. **EmptyState restructuring**: `EmptyStateHeader`/`EmptyStateIcon` merged into `EmptyState` as props
   - `titleText`, `headingLevel`, `icon` now direct props on `<EmptyState>`
   - Affected: `errorMessage.tsx`, `notFound.tsx`, `viewCredentialsList.tsx`, `viewScansList.tsx`, `viewSourcesList.tsx`, `showScansModal.tsx`, `NoDataEmptyState.tsx`, `StateError.tsx`

3. **PageSection variant values**: `variant` prop now only accepts `"default"` or `"secondary"`
   - Removed unsupported variant values from `viewCredentialsList.tsx`, `viewScansList.tsx`, `viewSourcesList.tsx`

4. **PageSection hasBodyWrapper**: Added `hasBodyWrapper={false}` where `isWidthLimited` was previously used

5. **Toolbar prop renames** (chip → label):
   - `chips` → `labels`, `deleteChip` → `deleteLabel` on `ToolbarFilter`
   - `MultiselectFilterControl.tsx`, `SelectFilterControl.tsx`

6. **ToolbarGroup variant renames**:
   - `variant="icon-button-group"` → `variant="action-group-plain"`
   - `variant="button-group"` → `variant="action-group"`

7. **Toolbar align values**: `alignLeft` → `alignStart`, `alignRight` → `alignEnd`

8. **Toolbar spacer/gap**: `spacer` → `gap`, `spaceItems` removed

9. **MenuToggle splitButtonOptions**: `splitButtonOptions` → `splitButtonItems` in `ToolbarBulkSelector.tsx`

10. **Color token placeholders**: `global_*_color_*` tokens replaced with `t_temp_dev_tbd` placeholders

11. **Unused import cleanup**: Removed unused `EmptyStateHeader`, `EmptyStateIcon` imports

---

## Phase 2: Dependency Updates

```bash
npm install @patternfly/react-core@6 @patternfly/react-table@6 @patternfly/react-icons@6 \
  @patternfly/patternfly@6 @patternfly/react-styles@6 @patternfly/react-tokens@6
```

---

## Phase 3: Manual Fixes

### 3.1 Deprecated Select/SelectOption Removal
**Files**: `MultiselectFilterControl.tsx`, `SelectFilterControl.tsx`, `FilterToolbar.tsx`

The old deprecated `Select`, `SelectOption`, `SelectOptionObject`, `SelectVariant`, `SelectProps` from `@patternfly/react-core/deprecated` were **fully removed** in PF6.

**Solution**: Rewrote both filter controls to use PF6's composable Select pattern:
- `Select` + `SelectList` + `SelectOption` from `@patternfly/react-core`
- `MenuToggle` + `MenuToggleElement` for the toggle
- Checkbox variant uses `hasCheckbox` prop on `SelectOption`
- Badge component for showing selection count

### 3.2 OptionPropsWithKey Type
**File**: `FilterToolbar.tsx`

The `OptionPropsWithKey` interface previously extended `SelectOptionProps` from the deprecated module. 

**Solution**: Created a standalone interface:
```typescript
export interface OptionPropsWithKey {
  key: string;
  value: string;
  label?: string;
  children?: React.ReactNode;
}
```

### 3.3 Toolbar Align Values
**File**: `usePaginationPropHelpers.ts`

Changed `align: { default: 'alignRight' }` → `align: { default: 'alignEnd' }`

### 3.4 Color Token Replacements
**File**: `contextIcon.tsx`

Replaced `t_temp_dev_tbd` placeholder tokens with proper PF6 tokens:
| Old Token (PF5) | New Token (PF6) |
|-----------------|-----------------|
| `global_Color_dark_100` (gray) | `t_global_icon_color_100` |
| `global_success_color_100` (green) | `t_global_icon_color_status_success_default` |
| `global_warning_color_100` (yellow) | `t_global_icon_color_status_warning_default` |
| `global_danger_color_100` (red) | `t_global_icon_color_status_danger_default` |

**File**: `StateError.tsx` — Token import for `global_danger_color_200` removed (was only used for EmptyStateIcon color prop, which was removed).

### 3.5 EmptyState Title Simplification
**Files**: `errorMessage.tsx`, `NoDataEmptyState.tsx`, `StateError.tsx`

Simplified `titleText={<Title headingLevel="h2" size="lg">...</Title>}` to direct `titleText="..."` with `headingLevel="h2"` prop, since `titleText` accepts `ReactNode` and `EmptyState` now handles heading level via its own `headingLevel` prop.

### 3.6 CSS Class Prefix Updates (`pf-v5-` → `pf-v6-`)
Applied global search-and-replace across all `.tsx`, `.ts`, and `.css` files:
- `viewLayoutToolbar.tsx`: `pf-v5-theme-dark` → `pf-v6-theme-dark`, `pf-v5-c-avatar` → `pf-v6-c-avatar`
- `viewLayoutToolbar.css`: `pf-v5-c-avatar` → `pf-v6-c-avatar`
- `showAggregateReportModal.tsx`: `pf-v5-u-mb-lg` → `pf-v6-u-mb-lg`
- `showSourceConnectionsModal.css`: `pf-v5-c-table` → `pf-v6-c-table`
- Test files: all `pf-v5-c-button`, `pf-v5-c-form__group`, `pf-v5-c-helper-text` → `pf-v6-*`

### 3.7 CSS Token Variable Updates
**File**: `viewLayoutToolbar.css`
- `--pf-v6-global--spacer--sm` → `--pf-t--global--spacer--sm` (PF6 uses `--pf-t--` prefix for design tokens)

**File**: `showSourceConnectionsModal.css`
- `--pf-v6-c-table__expandable-row-content--PaddingTop` → `--pf-v6-c-table__expandable-row-content--PaddingBlockStart` (PF6 uses logical properties)

---

## Phase 4: Codemod Cleanup

Ran `npx @patternfly/pf-codemods@latest --v6 --only data-codemods-cleanup --fix ./src` to remove `data-codemods` attributes.

---

## Phase 5: Lint Fix

Ran `npm run test:lint-fix` to fix formatting issues introduced by codemods (tab→space, line wrapping).

---

## Phase 6: Test Updates

### Snapshot Updates
- **40 snapshot updates** across 16 test suites in `src/` — color values changed (e.g., `#f0ab00` → `#73480b` for warning, `#c9190b` → `#b1380b` for danger), CSS class prefixes updated, component structure changes
- **2 integration test snapshots** updated — line number shifts due to code changes

### Test Logic Updates
**File**: `viewLayoutToolbarInteractions.test.tsx`

PF6 behavior change: `data-ouia-component-id` on `MenuToggle` is overridden by PF6's auto-generated OUIA IDs.

**Solution**: Updated selectors:
- Help menu toggle: Find via CSS class `button.pf-v6-c-menu-toggle.pf-m-plain`
- User dropdown: Find via `screen.getByText('username').closest('button')`

---

## Key Learnings

1. **Codemods handle ~70% of changes** — particularly EmptyState restructuring, Modal deprecation, toolbar prop renames
2. **Deprecated Select components are fully removed** in PF6 — must rewrite to composable Select/MenuToggle pattern
3. **Color tokens get placeholder values** (`t_temp_dev_tbd`) that MUST be manually replaced
4. **CSS custom properties changed naming scheme** — `--pf-v5-global--*` → `--pf-t--global--*` for design tokens, `--pf-v5-c-*` → `--pf-v6-c-*` for component tokens
5. **CSS logical properties** adopted — `PaddingTop` → `PaddingBlockStart`
6. **OUIA component IDs** — custom `data-ouia-component-id` on MenuToggle may be overridden in PF6; tests should use more resilient selectors
7. **PF6 color palette changed** — icon/status colors shifted (snapshots will need updates)
