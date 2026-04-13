# PatternFly 5→6 Migration Automation Gap Analysis

## Executive Summary

The automation pipeline (semver-analyzer → breaking-changes rules → fix-guidance/strategies → goose LLM fixer) successfully **detects** the majority of PF5→6 breaking changes but fails to **fix** a critical subset. After the automated fix pass, 44 violation rule IDs remained unresolved, requiring manual intervention. This document categorizes every gap encountered during manual remediation, traces it to the corresponding rule/strategy, and prescribes specific improvements.

The gaps fall into three tiers:
- **Tier 1 — Missing rules entirely** (no detection, no fix)
- **Tier 2 — Detection exists but fix strategy is absent or too weak** (rule fires but goose can't act on it)
- **Tier 3 — Post-fix side effects** (fixes cause secondary failures in lint, tests, snapshots)

---

## Tier 1: Missing Rules

These gaps have **no rule** in `breaking-changes.yaml` and **no strategy** in `fix-strategies.json`. The automation is blind to them.

### GAP-1: Modal `actions` prop → `ModalFooter` children

| Field | Value |
|-------|-------|
| **Severity** | Critical — causes build failure (TS2322) |
| **Affected pattern** | `<Modal actions={[<Button>...</Button>]}>` |
| **Required transformation** | Remove `actions` prop; wrap the action buttons in `<ModalFooter>` as a child of Modal |
| **Current state in rules** | The `actions` prop removal IS documented in `fix-guidance.yaml` (line 5123) but with `strategy: find_alternative` and `confidence: low`. There is **no entry in `fix-strategies.json`** and **no rule in `breaking-changes.yaml`** that maps `actions` to `ModalFooter`. |
| **Why it was missed** | The semver-analyzer detected that `actions` was removed from `ModalProps`, but the fix-guidance only generated a generic "find alternative" instruction. Unlike the `title`→`ModalHeader` and `footer`→`ModalFooter` transformations (which have dedicated `PropToChild`/`PropToChildren` strategies), `actions` was categorized as a simple prop removal without a migration path. |
| **Recommended fix** | Add a new rule and strategy: |

```yaml
# breaking-changes.yaml — new rule
- ruleID: sd-prop-to-children-modal-actions-to-modalfooter
  description: |
    The `actions` prop has been removed from Modal. Move action elements
    into a <ModalFooter> child component.

    Before:
      <Modal actions={[<Button key="ok">OK</Button>, <Button key="cancel">Cancel</Button>]}>
        {content}
      </Modal>

    After:
      <Modal>
        {content}
        <ModalFooter>
          <Button key="ok">OK</Button>
          <Button key="cancel">Cancel</Button>
        </ModalFooter>
      </Modal>
  category: mandatory
  effort: 3
  labels:
    - change-type=prop-to-children
    - family=Modal
    - package=@patternfly/react-core
  when:
    frontend.referenced:
      pattern: ^Modal$
      location: JSX_COMPONENT
      from: '@patternfly/react-core'
      props:
        - actions
```

```json
// fix-strategies.json — new entry
"sd-prop-to-children-modal-actions-to-modalfooter": {
  "strategy": "PropToChildren",
  "from": "actions",
  "component": "Modal",
  "prop": "actions",
  "replacement": "ModalFooter",
  "importFrom": "@patternfly/react-core",
  "notes": "The actions prop is an array of ReactNode. Unwrap the array and place elements directly inside <ModalFooter>."
}
```

### GAP-2: DropdownList wrapper required for DropdownItem children

| Field | Value |
|-------|-------|
| **Severity** | Critical — items silently don't render (no build error, functional failure) |
| **Affected pattern** | `<Dropdown><DropdownItem>...</DropdownItem></Dropdown>` (without `DropdownList` wrapper) |
| **Required transformation** | Wrap `DropdownItem` children in `<DropdownList>` |
| **Current state in rules** | No conformance rule `sd-cf-dropdown-dropdown-req-list` exists. The `DropdownList` component is mentioned in the description of deprecated Dropdown migration rules (e.g., BadgeToggle removal guidance at line 9650) as part of an example, but there is no rule that **enforces** its presence. |
| **Why it was missed** | The old PF5 Dropdown (now in deprecated path) did not require DropdownList. The new PF6 Dropdown does, but the semver-analyzer only detects API signature changes — it does not enforce composition/structural requirements for the *new* Dropdown since it's not a "breaking change" from PF5's deprecated API but rather a requirement of the new replacement API. |
| **Recommended fix** | Add a conformance rule: |

```yaml
# breaking-changes.yaml — new rule
- ruleID: sd-cf-dropdown-dropdown-req-dropdownlist
  description: |
    <Dropdown> must contain a <DropdownList> wrapper around <DropdownItem> children.
    Without <DropdownList>, menu items will not render in PF6.

    Before:
      <Dropdown>
        <DropdownItem>Item 1</DropdownItem>
        <DropdownItem>Item 2</DropdownItem>
      </Dropdown>

    After:
      <Dropdown>
        <DropdownList>
          <DropdownItem>Item 1</DropdownItem>
          <DropdownItem>Item 2</DropdownItem>
        </DropdownList>
      </Dropdown>
  category: mandatory
  effort: 1
  labels:
    - change-type=conformance
    - family=Dropdown
    - package=@patternfly/react-core
  when:
    frontend.referenced:
      pattern: ^Dropdown$
      location: JSX_COMPONENT
      from: '@patternfly/react-core'
      children:
        without: DropdownList
        with: DropdownItem
```

### GAP-3: MenuToggle `data-ouia-component-id` → `ouiaId` prop

| Field | Value |
|-------|-------|
| **Severity** | Medium — no build error, but OUIA-based test selectors and QE automation break silently |
| **Affected pattern** | `<MenuToggle data-ouia-component-id="my-id">` |
| **Required transformation** | Change to `<MenuToggle ouiaId="my-id">` |
| **Current state in rules** | No rule exists. The `ouiaId` prop is mentioned in matching-prop lists for deprecated→new component migration (e.g., Dropdown, Select), but there is no rule that detects `data-ouia-component-id` HTML attributes on PF6 components and recommends using the `ouiaId` prop instead. |
| **Why it was missed** | This is not a PF5→PF6 breaking change per se — it's a behavioral difference in how PF6's `useOUIAProps` hook interacts with raw HTML data attributes. The semver-analyzer compares TypeScript interfaces, not runtime behavior of OUIA attribute handling. |
| **Recommended fix** | Add a best-practice/conformance rule: |

```yaml
# breaking-changes.yaml — new rule
- ruleID: sd-best-practice-menutoggle-ouiaid
  description: |
    In PF6, MenuToggle uses useOUIAProps() internally which auto-generates
    data-ouia-component-id attributes, overriding any data-ouia-component-id
    passed as an HTML attribute. Use the `ouiaId` prop instead.

    Before: <MenuToggle data-ouia-component-id="my-toggle">
    After:  <MenuToggle ouiaId="my-toggle">
  category: optional
  effort: 1
  labels:
    - change-type=best-practice
    - family=MenuToggle
    - package=@patternfly/react-core
  when:
    frontend.referenced:
      pattern: ^MenuToggle$
      location: JSX_COMPONENT
      from: '@patternfly/react-core'
      props:
        - data-ouia-component-id
```

---

## Tier 2: Detection Exists, Fix Strategy Insufficient

These have rules that **fire correctly** but the assigned fix strategy is too generic for the LLM fixer to execute reliably. The violations appear in the post-fix `kantra-post-pattern/output.yaml` as unresolved.

### GAP-4: EmptyStateHeader/EmptyStateIcon removal (LlmAssisted/Manual — not actionable)

| Field | Value |
|-------|-------|
| **Severity** | Critical — causes build failure (TS2305, TS2724) |
| **Rules that fire** | `semver-emptystateheader-component-import-deprecated` (strategy: `LlmAssisted`), `semver-emptystateicon-component-import-deprecated` (strategy: `LlmAssisted`), `sd-composition-emptystate-removed-member-emptystateheader` (strategy: `Manual`), `sd-composition-emptystate-removed-member-emptystateicon` (strategy: `Manual`), `sd-child-to-prop-emptystate-emptystateicon-to-icon` (strategy: `ChildToProp`) |
| **What went wrong** | Five separate rules fire for a single conceptual change. The `ChildToProp` strategy for the icon is correct in principle but doesn't execute the full transformation. The `Manual` and `LlmAssisted` strategies for header/icon removal provide no concrete code transformation. The LLM fixer receives a generic message like "Remove <EmptyStateHeader> from JSX and move its props to <EmptyState>" but fails to execute the multi-step JSX refactor reliably. |
| **Required transformation** | A single composite operation: (1) Extract `titleText`, `headingLevel`, `icon` props from `<EmptyStateHeader>`, (2) promote them to the parent `<EmptyState>`, (3) extract the component reference from `<EmptyStateIcon icon={X} />` to just `X`, (4) remove `<EmptyStateHeader>` and `<EmptyStateIcon>` JSX elements, (5) remove imports |
| **Recommended fix** | Consolidate the five rules into a single deterministic `CompositionChange` strategy with explicit before/after templates: |

```json
// fix-strategies.json — replace existing entries
"sd-emptystate-header-icon-consolidation": {
  "strategy": "CompositionChange",
  "component": "EmptyState",
  "steps": [
    {
      "action": "extract_child_props_to_parent",
      "child": "EmptyStateHeader",
      "parent": "EmptyState",
      "prop_map": {
        "titleText": "titleText",
        "headingLevel": "headingLevel",
        "headerClassName": "headerClassName",
        "titleClassName": "titleClassName"
      }
    },
    {
      "action": "extract_nested_prop",
      "child": "EmptyStateIcon",
      "child_prop": "icon",
      "parent": "EmptyState",
      "parent_prop": "icon",
      "unwrap": true,
      "notes": "icon={<EmptyStateIcon icon={Spinner} />} becomes icon={Spinner}. The value is a component reference, not a JSX element."
    },
    {
      "action": "remove_child_component",
      "child": "EmptyStateHeader"
    },
    {
      "action": "remove_child_component",
      "child": "EmptyStateIcon"
    },
    {
      "action": "remove_import",
      "symbols": ["EmptyStateHeader", "EmptyStateIcon"]
    }
  ],
  "before": "<EmptyState>\n  <EmptyStateHeader headingLevel=\"h4\" titleText=\"Title\" icon={<EmptyStateIcon icon={PlusCircleIcon} />} />\n  <EmptyStateBody>Description</EmptyStateBody>\n</EmptyState>",
  "after": "<EmptyState headingLevel=\"h4\" titleText=\"Title\" icon={PlusCircleIcon}>\n  <EmptyStateBody>Description</EmptyStateBody>\n</EmptyState>"
}
```

### GAP-5: Modal `title` prop → `ModalHeader` (PropToChild — not executing)

| Field | Value |
|-------|-------|
| **Severity** | Critical — no visible modal titles (functional regression, no build error) |
| **Rule that fires** | `sd-prop-to-child-modal-title-to-modalheader` (strategy: `PropToChild`) |
| **What went wrong** | The rule and strategy are correctly defined. The `PropToChild` strategy specifies `from: "title"`, `replacement: "ModalHeader"`. However, the violation remained in `kantra-post-pattern/output.yaml`, meaning the goose fixer either failed to apply it or applied it incorrectly and the fix was reverted. |
| **Likely root cause** | The `PropToChild` strategy may not handle the case where the Modal already has children (content). Moving `title` to `<ModalHeader title={...} />` requires inserting a new child as the **first** child of Modal, which is a position-sensitive JSX transformation. If the fixer inserts it in the wrong position or fails to handle the JSX structure, the fix may be invalid. |
| **Recommended fix** | Enhance the `PropToChild` strategy implementation to: (1) Always insert the new child component as the **first** child, (2) add `ModalHeader` to the import statement if not already imported, (3) handle the case where `title` is a JSX expression (template literal, ternary, function call). Add explicit before/after examples to the strategy: |

```json
"sd-prop-to-child-modal-title-to-modalheader": {
  "strategy": "PropToChild",
  "from": "title",
  "component": "Modal",
  "prop": "title",
  "replacement": "ModalHeader",
  "importFrom": "@patternfly/react-core",
  "insertPosition": "first",
  "before": "<Modal title=\"My Title\" isOpen={isOpen}>\n  <p>Content</p>\n</Modal>",
  "after": "<Modal isOpen={isOpen}>\n  <ModalHeader title=\"My Title\" />\n  <p>Content</p>\n</Modal>",
  "notes": "The title value can be a string literal, template literal, ternary expression, or variable. Preserve the exact expression when moving it to ModalHeader."
}
```

### GAP-6: PropValueChange strategies missing `to` values

| Field | Value |
|-------|-------|
| **Severity** | High — causes build failure (TS2322) |
| **Rules that fire** | `sd-prop-value-toolbargroup-align-alignright`, `sd-prop-value-toolbargroup-gap-spacernone`, `sd-prop-value-toolbargroup-gap-spacermd` |
| **What went wrong** | The strategies have `from` values (e.g., `spacerNone`) but **no `to` value**: |

```json
"sd-prop-value-toolbargroup-gap-spacernone": {
  "strategy": "PropValueChange",
  "from": "spacerNone",
  "component": "ToolbarGroup",
  "prop": "gap"
}
```

The fixer knows the old value is invalid but doesn't know the replacement. The value mappings **do** exist in the rule descriptions in `breaking-changes.yaml` but are not encoded in the strategy's `to` field.

| **Recommended fix** | Add `to` values to all `PropValueChange` strategies: |

```json
"sd-prop-value-toolbargroup-gap-spacernone": {
  "strategy": "PropValueChange",
  "from": "spacerNone",
  "to": "gapNone",
  "component": "ToolbarGroup",
  "prop": "gap"
},
"sd-prop-value-toolbargroup-gap-spacermd": {
  "strategy": "PropValueChange",
  "from": "spacerMd",
  "to": "gapMd",
  "component": "ToolbarGroup",
  "prop": "gap"
},
"sd-prop-value-toolbargroup-align-alignright": {
  "strategy": "PropValueChange",
  "from": "alignRight",
  "to": "alignEnd",
  "component": "ToolbarGroup",
  "prop": "align"
}
```

Apply the same fix to all `PropValueChange` entries across ToolbarItem, ToolbarToggleGroup variants and all other spacer/align values (spacerSm→gapSm, spacerLg→gapLg, alignLeft→alignStart).

### GAP-7: Deprecated Select complete rewrite (LlmAssisted — too complex)

| Field | Value |
|-------|-------|
| **Severity** | Critical — causes build failure (TS2305) |
| **Rules that fire** | `semver-packages-react-core-src-deprecated-components-select-select-d-ts-select-removed`, `semver-packages-react-core-src-deprecated-components-select-select-d-ts-selectprops-removed`, `semver-selectoptionobject-component-import-deprecated`, multiple SelectOption/SelectVariant rules |
| **What went wrong** | The strategy is `LlmAssisted` with `member_mappings` providing partial prop correspondence. However, the PF5 deprecated Select and PF6 Menu-based Select have fundamentally different APIs — it's not a prop rename but a complete architectural rewrite. The LLM fixer received member mappings but couldn't reliably rewrite a `<Select variant={SelectVariant.checkbox} hasInlineFilter onFilter={...}>` into the composition-based `<Select><MenuSearch><SearchInput/></MenuSearch><SelectList><SelectOption hasCheckbox/></SelectList></Select>` pattern. |
| **Recommended fix** | This is the hardest gap to automate. Two approaches: |

**Option A: Template-based replacement (medium effort)**
Provide complete before/after code templates for the most common Select patterns:

```json
"semver-deprecated-select-to-new-select": {
  "strategy": "CompositionChange",
  "templates": [
    {
      "name": "single-select",
      "detect": "Select from deprecated, no variant or variant=single",
      "before_pattern": "<Select onToggle={fn} selections={val} onSelect={fn} isOpen={bool} placeholderText={str}>{options}</Select>",
      "after_pattern": "<Select isOpen={bool} onSelect={fn} onOpenChange={fn} selected={val} toggle={ref => <MenuToggle ref={ref} onClick={fn} isExpanded={bool}>{str}</MenuToggle>}><SelectList>{options}</SelectList></Select>"
    },
    {
      "name": "checkbox-select",
      "detect": "variant={SelectVariant.checkbox}",
      "notes": "Each SelectOption needs hasCheckbox and isSelected props"
    },
    {
      "name": "typeahead-select",
      "detect": "variant={SelectVariant.typeahead} or hasInlineFilter",
      "notes": "Add MenuSearch > MenuSearchInput > SearchInput as first child of Select"
    }
  ]
}
```

**Option B: Guided LLM with concrete examples (lower effort)**
Enhance the LlmAssisted strategy with complete working code examples instead of just member_mappings. Include the PF6 Select imports needed (`Select`, `SelectList`, `SelectOption`, `MenuToggle`, `MenuSearch`, `MenuSearchInput`, `SearchInput` from `@patternfly/react-core`).

---

## Tier 3: Post-Fix Side Effects

These are not PF5→6 API changes but consequences of the migration that the automation pipeline does not handle.

### GAP-8: Snapshot regeneration not automated

| Field | Value |
|-------|-------|
| **Severity** | High — causes test suite failure |
| **Description** | Every PF component change (CSS class prefix `pf-v5`→`pf-v6`, removed default props, new DOM structure) invalidates existing Jest snapshots. 16 snapshot files needed regeneration in this project. |
| **Current state** | No automation step runs `jest --updateSnapshot` after the fix pass. |
| **Recommended fix** | Add a pipeline stage after the goose fixer: |

```bash
# Post-fix pipeline step
npm run build  # Verify build passes first
npx jest --updateSnapshot --passWithNoTests  # Regenerate all snapshots
```

**Important caveats:**
- Only run snapshot updates AFTER verifying the build passes (broken code produces wrong snapshots)
- The pipeline should diff the snapshot changes and flag any that look suspicious (e.g., a component disappearing entirely from a snapshot rather than just CSS class changes)
- Integration test snapshots (`tests/` directory) also need updating — they track source line numbers and build output file lists

### GAP-9: Lint/prettier violations from code transformations

| Field | Value |
|-------|-------|
| **Severity** | Medium — causes lint CI failure |
| **Description** | Automated code transformations produce lines that violate the project's prettier/eslint configuration. For example, consolidating `<EmptyState>` + `<EmptyStateHeader headingLevel="h4" titleText={...} icon={...}>` into a single `<EmptyState headingLevel="h4" titleText={...} icon={PlusCircleIcon}>` element creates a line that exceeds the max line length. Removing Modal's `title` prop changes the prop-per-line formatting. |
| **Current state** | No post-fix lint step. |
| **Recommended fix** | Add a pipeline stage: |

```bash
# Post-fix pipeline step
npx eslint --fix --ext=ts,tsx ./src  # Auto-fix prettier formatting
```

### GAP-10: Unused imports left behind after component removal

| Field | Value |
|-------|-------|
| **Severity** | Medium — causes lint failure (no-unused-vars) |
| **Description** | When the fixer removes component usage (e.g., `EmptyStateHeader`, `EmptyStateIcon`) but doesn't clean up the import statement, eslint reports `@typescript-eslint/no-unused-vars`. In this project, `ToolbarExpandIconWrapper` and `ToolbarToggleGroup` were also unused but still imported. |
| **Current state** | The fix-guidance for EmptyState rules mentions "Remove any imports of EmptyStateHeader" but the fixer doesn't reliably execute import cleanup. |
| **Recommended fix** | Two approaches: (1) Ensure every `CompositionChange` and `Manual` strategy includes an explicit `remove_import` step. (2) Add a post-fix pipeline step that runs an unused-import cleaner: |

```bash
# Post-fix pipeline step  
npx eslint --fix --rule '{"@typescript-eslint/no-unused-vars": "error"}' --ext=ts,tsx ./src
```

### GAP-11: Test interaction patterns break with PF6 Popper

| Field | Value |
|-------|-------|
| **Severity** | Medium — test failures only (no production impact) |
| **Description** | PF6's Dropdown component renders menu content via a Popper portal to `document.body`. In JSDOM (Jest), `userEvent.click()` on a MenuToggle can trigger a race condition with the Dropdown's `window.addEventListener('click', handleClick)` handler, causing the dropdown to open and immediately close. Tests must use `fireEvent.click()` wrapped in `act()` instead. Additionally, PF6 Dropdown Popper uses `appendTo: () => document.body` by default, so menu items appear outside the component's DOM tree. |
| **Current state** | The rules file has 28 `change-type=test-impact` rules that flag DOM/role changes, but none address the Popper portal rendering or the userEvent/fireEvent incompatibility. |
| **Recommended fix** | Add a test-impact rule and guidance: |

```yaml
# breaking-changes.yaml — new rule
- ruleID: sd-test-dropdown-popper-portal
  description: |
    PF6 Dropdown renders menu items via a Popper portal to document.body.
    Tests using userEvent.click() to open Dropdown toggles may fail due to
    event propagation conflicts with PF6's internal window click handler.

    Fix: Use fireEvent.click() wrapped in act() for toggle clicks:
      await act(async () => { fireEvent.click(toggleButton); });

    Menu items appear at document.body level, not inside the component tree.
    Use screen.getByText() or screen.getByRole() which search the full document.
  category: optional
  effort: 3
  labels:
    - change-type=test-impact
    - family=Dropdown
    - package=@patternfly/react-core
  when:
    frontend.referenced:
      pattern: ^Dropdown$
      location: IMPORT
      from: '@patternfly/react-core'
      file_pattern: '.*\.(test|spec)\.(ts|tsx|js|jsx)$'
```

---

## Priority Matrix

| Gap | Tier | Severity | Effort to Fix in Pipeline | Impact on Full Automation |
|-----|------|----------|--------------------------|--------------------------|
| GAP-1: Modal `actions`→`ModalFooter` | 1 (Missing) | Critical | Medium — new `PropToChildren` rule + strategy | High — very common pattern |
| GAP-2: DropdownList wrapper | 1 (Missing) | Critical | Low — new conformance rule | Medium — affects new Dropdown usage |
| GAP-3: MenuToggle OUIA IDs | 1 (Missing) | Medium | Low — new best-practice rule | Low — only affects OUIA-based testing |
| GAP-4: EmptyState consolidation | 2 (Weak fix) | Critical | High — new composite `CompositionChange` strategy | High — very common pattern |
| GAP-5: Modal `title`→`ModalHeader` | 2 (Weak fix) | Critical | Medium — fix `PropToChild` implementation | High — affects every Modal |
| GAP-6: PropValueChange missing `to` | 2 (Weak fix) | High | Low — add `to` values to existing strategies | Medium — mechanical fix |
| GAP-7: Deprecated Select rewrite | 2 (Weak fix) | Critical | Very High — template-based composition | High — complex multi-file rewrites |
| GAP-8: Snapshot regeneration | 3 (Side effect) | High | Low — add pipeline step | High — universal |
| GAP-9: Lint/prettier auto-fix | 3 (Side effect) | Medium | Low — add pipeline step | High — universal |
| GAP-10: Unused import cleanup | 3 (Side effect) | Medium | Low — add pipeline step | Medium |
| GAP-11: Test Popper patterns | 3 (Side effect) | Medium | Medium — new test-impact rule | Low — niche |

---

## Recommended Implementation Order

### Phase 1: Quick wins (close the build-failure gaps)
1. **GAP-6**: Add `to` values to all `PropValueChange` strategies — purely mechanical, high ROI
2. **GAP-8**: Add `jest --updateSnapshot` pipeline step — one line, fixes all snapshot failures
3. **GAP-9**: Add `eslint --fix` pipeline step — one line, fixes all formatting violations
4. **GAP-10**: Add unused-import cleanup step — can combine with GAP-9

### Phase 2: New rules for missing coverage
4. **GAP-1**: Add `Modal actions→ModalFooter` rule + `PropToChildren` strategy — high frequency pattern
5. **GAP-2**: Add `DropdownList` conformance rule — prevents silent rendering failures
6. **GAP-5**: Fix the `PropToChild` implementation for `Modal title→ModalHeader` — rule exists, just needs to execute properly

### Phase 3: Complex composition changes
7. **GAP-4**: Build the EmptyState composite `CompositionChange` strategy — requires multi-step JSX transformation
8. **GAP-7**: Enhance deprecated Select migration with templates/examples — hardest gap, may always need LLM assistance

### Phase 4: Test automation
9. **GAP-11**: Add Popper test-impact rule — informational, helps engineers
10. **GAP-3**: Add MenuToggle OUIA best-practice rule — edge case

---

## Metrics

| Metric | Value |
|--------|-------|
| Total build errors encountered | 25 (across 8 files) |
| Build errors the automation fixed | 0 (all 25 remained in post-pattern output) |
| Total test failures encountered | ~50 (snapshots) + 5 (functional) + 13 (lint) |
| Test failures addressable by pipeline steps (GAP-8,9,10) | ~63 of 68 |
| Distinct gap categories | 11 |
| Gaps fixable with < 1 day of engineering | 6 (GAP-1,2,3,6,8,9) |
| Gaps requiring strategy implementation work | 3 (GAP-4,5,7) |
| Gaps that are informational/test-only | 2 (GAP-10,11) |
