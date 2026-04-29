# PF5 to PF6 Migration Issue: Modal `actions` Prop Not Migrated to `<ModalFooter>`

## Summary

When migrating from PatternFly 5 to PatternFly 6, the `Modal` component was decomposed from a monolithic component into composable sub-components (`Modal`, `ModalHeader`, `ModalBody`, `ModalFooter`). The automated migration tooling correctly restructured the modal layout (extracting `title` into `<ModalHeader>`, wrapping children in `<ModalBody>`) but failed to migrate the `actions` prop into a `<ModalFooter>` component in one of two identical files. This results in `actions` being destructured from props but never rendered, causing both a lint error and a silent loss of functionality (footer buttons disappear from the modal).

## Affected File

`src/views/scans/showAggregateReportModal.tsx`

**ESLint error:**
```
src/views/scans/showAggregateReportModal.tsx
  84:3  error  'actions' is defined but never used. Allowed unused args must match /^_/u  @typescript-eslint/no-unused-vars
```

## The PF5 Pattern

In PatternFly 5, `Modal` accepted `title` and `actions` as direct props. The `actions` prop rendered buttons in the modal footer. A common pattern was to conditionally spread it:

```tsx
// PF5 — monolithic Modal with props
<Modal
  variant={ModalVariant.small}
  title={t('modal.title', { context: 'scan-summary' })}
  isOpen={isOpen}
  onClose={() => onClose()}
  {...(actions && { actions })}
>
  {/* children rendered as modal body */}
</Modal>
```

The component accepted `actions` via its props interface:
```tsx
interface ShowAggregateReportModalProps {
  isOpen: boolean;
  report?: Report;
  onClose?: () => void;
  actions?: React.ReactNode[];
}
```

And callers passed action buttons (typically a close button) through it:
```tsx
<ShowAggregateReportModal
  report={aggregateReport}
  isOpen={aggregateReport !== undefined}
  onClose={() => setAggregateReport(undefined)}
  actions={[
    <Button key="close" variant="secondary" onClick={() => setAggregateReport(undefined)}>
      {t('table.label', { context: 'close' })}
    </Button>
  ]}
/>
```

## The PF6 Pattern

In PatternFly 6, `Modal` was decomposed. The `title` prop moved to `<ModalHeader>`, children must be wrapped in `<ModalBody>`, and `actions` must be placed inside `<ModalFooter>`:

```tsx
// PF6 — composable Modal with sub-components
<Modal variant={ModalVariant.small} isOpen={isOpen} onClose={() => onClose()}>
  <ModalHeader title={t('modal.title', { context: 'scan-summary' })} />
  <ModalBody>
    {/* body content */}
  </ModalBody>
  {actions && <ModalFooter>{actions}</ModalFooter>}
</Modal>
```

## What the Migration Tooling Did

The tooling correctly:
1. Removed `title` from `<Modal>` props and created `<ModalHeader title={...} />`
2. Wrapped the former `children` in `<ModalBody>`
3. Added `ModalBody` and `ModalHeader` to the import statement
4. Updated CSS class prefix from `pf-v5-` to `pf-v6-`
5. Removed the spread pattern `{...(actions && { actions })}` from `<Modal>` (since PF6 `Modal` no longer accepts `actions`)

The tooling failed to:
1. Recognize that the removed `actions` prop spread needed to become a `<ModalFooter>` child component
2. Add `ModalFooter` to the import statement
3. Add `{actions && <ModalFooter>{actions}</ModalFooter>}` after `</ModalBody>`

The `actions` variable was left destructured in the component's parameter list but with no JSX reference, creating an unused variable.

## Evidence: Correct Migration in the Same Codebase

`src/views/scans/showScansModal.tsx` had the identical PF5 pattern and was correctly migrated. Comparing the two shows the exact gap.

**showScansModal.tsx — PF5 (before):**
```tsx
<Modal
  variant={ModalVariant.medium}
  title={t('view.label', { context: 'scans-names', name: scan?.name })}
  isOpen={isOpen}
  onClose={() => onClose()}
  {...(actions && { actions })}
>
  {/* body content */}
</Modal>
```

**showScansModal.tsx — PF6 (after, correct):**
```tsx
<Modal variant={ModalVariant.medium} isOpen={isOpen} onClose={() => onClose()}>
  <ModalHeader title={t('view.label', { context: 'scans-names', name: scan?.name })} />
  <ModalBody>
    {/* body content */}
  </ModalBody>
  {actions && <ModalFooter>{actions}</ModalFooter>}
</Modal>
```

**showAggregateReportModal.tsx — PF6 (after, broken):**
```tsx
<Modal variant={ModalVariant.small} isOpen={isOpen} onClose={() => onClose()}>
  <ModalHeader title={t('modal.title', { context: 'scan-summary' })} />
  <ModalBody>
    {/* body content */}
  </ModalBody>
  {/* <ModalFooter> is missing — actions is destructured but never rendered */}
</Modal>
```

## The Fix

1. Import `ModalFooter` from `@patternfly/react-core`
2. Add `{actions && <ModalFooter>{actions}</ModalFooter>}` after `</ModalBody>`, before `</Modal>`

No changes needed to the props interface or call sites.

---

## Analysis of Existing Migration Rules and Fix-Guidance

### Relevant Existing Rule

The rule **`semver-modal-component-import-deprecated`** in `rules/semver_rules/breaking-changes-api.yaml` (line 9729) is the primary detection rule for this scenario. It is well-written and covers the right scope:

- **Detection:** Uses an `or` clause to fire when *any* of the 12 removed props (including `actions`) are found as a `JSX_PROP` on a `<Modal>` component from `@patternfly/react-core`.
- **Message:** Lists all removed props and maps them to child components: `<ModalBody>` for body props, `<ModalFooter>` for `footer`, `<ModalHeader>` for header/title props.
- **Gap in the message:** The rule message explicitly says `actions` has "no direct child component match (handle manually)". This is the root problem — `actions` is listed alongside `hasNoBodyWrapper`, `showClose`, and `titleLabel` as having no clear child component target. **But `actions` does have a clear target: `<ModalFooter>`.** The rule already maps `footer` → `<ModalFooter>`, yet `actions` was excluded from that mapping. They serve the same purpose — `actions` was just the PF5 shorthand for rendering buttons in the footer.

### Why the Detection Rule Didn't Fire on This File

The detection rule matches `actions` as a **`JSX_PROP`** on `<Modal>`:

```yaml
- frontend.referenced:
    pattern: ^actions$
    location: JSX_PROP
    component: ^Modal$
    from: '@patternfly/react-core'
```

This detects `<Modal actions={...}>` but **not** `<Modal {...(actions && { actions })}>`. The conditional spread pattern is an object spread expression, not a named JSX prop. The static analyzer's `JSX_PROP` location type doesn't resolve spread expressions to determine which props they contain.

This is also why one file was fixed correctly and the other was not — the LLM-assisted fix engine (`fix-strategies.json` maps this rule to `"LlmAssisted"`) saw the same pattern in both files but may have handled them inconsistently because the rule didn't flag the file deterministically. The LLM may have correctly inferred the fix in `showScansModal.tsx` while missing it in `showAggregateReportModal.tsx`.

### Fix-Guidance Entries for `Modal.actions`

There are **two** separate fix-guidance entries for `Modal.actions`, which is itself a problem:

**Entry 1** (line 4898, for `@patternfly/react-core` — the new API):
```yaml
strategy: find_alternative
confidence: low
symbol: Modal.actions
fix_description: |-
  The property 'Modal.actions' has been removed.
  Action required:
  1. Find all usages of 'Modal.actions' in your codebase
  2. Identify an appropriate replacement (check the library's migration guide or changelog)
  3. Update each usage to use the replacement
  4. Remove any imports of 'Modal.actions'
```

**Entry 2** (line 9533, for `@patternfly/react-core/deprecated` — the old API):
```yaml
strategy: update_signature
confidence: high
symbol: Modal.actions
fix_description: |-
  Update all call sites of 'Modal.actions' to match the new signature.
  property `actions` was added to `ModalProps`
```

Neither entry tells the LLM what to actually do: wrap the actions content in `<ModalFooter>`. Entry 1 has `confidence: low` and says "identify an appropriate replacement" without naming one. Entry 2 is about the deprecated Modal's interface (where `actions` still exists), not the migration path.

### Recommended Changes

#### 1. Update the fix-guidance for `Modal.actions` (highest impact)

Replace the generic `find_alternative` entry (line 4898) with a concrete, actionable fix description:

```yaml
- ruleID: semver-packages-react-templates-src-components-select-typeaheadselect-d-ts-typeaheadselectoption-signature-changed-group-2
  strategy: find_alternative
  confidence: high
  source: manual
  symbol: Modal.actions
  file: packages/react-core/src/components/Modal/Modal.ModalProps.d.ts
  fix_description: |-
    The `actions` prop has been removed from <Modal>. Wrap the actions content
    in a <ModalFooter> child component instead.

    Before:
      <Modal actions={[<Button key="ok">OK</Button>]}>
        ...
      </Modal>

    After:
      <Modal>
        <ModalHeader ... />
        <ModalBody>
          ...
        </ModalBody>
        <ModalFooter>
          <Button key="ok">OK</Button>
        </ModalFooter>
      </Modal>

    Also handle the conditional spread pattern:
      Before: <Modal {...(actions && { actions })}>
      After:  {actions && <ModalFooter>{actions}</ModalFooter>} as last child of <Modal>

    If `actions` is a prop on a wrapper component (not directly on <Modal>),
    keep the prop in the interface and render it inside <ModalFooter> in the JSX.

    Add ModalFooter to the import from '@patternfly/react-core'.

    property `actions` was removed from `ModalProps`
  before: 'property: actions: any'
  search_pattern: \.actions\b
```

Key changes:
- `confidence: low` → `confidence: high` — this is a well-defined transformation, not a guess
- Generic "identify an appropriate replacement" → concrete before/after examples
- Explicitly calls out the conditional spread pattern `{...(actions && { actions })}` that caused this bug
- Covers the wrapper-component scenario (component accepts `actions` as its own prop and forwards to Modal)

#### 2. Update the rule message in `semver-modal-component-import-deprecated`

Move `actions` from the "handle manually" list to the `<ModalFooter>` mapping:

Current (line 9765):
```
Props with no direct child component match (handle manually): actions, hasNoBodyWrapper, showClose, titleLabel
```

Proposed:
```
Use these child components inside <Modal>:
  - <ModalBody> — pass as children: bodyAriaLabel, bodyAriaRole
  - <ModalFooter> — pass as children: actions, footer
  - <ModalHeader> — pass as props: description, help, title, titleIconVariant; pass as children: header

Props with no direct child component match (handle manually): hasNoBodyWrapper, showClose, titleLabel
```

#### 3. Consider a new detection rule for the spread pattern (optional, lower priority)

The current rule detects `actions` only as a `JSX_PROP`. If the analyzer supports it, add a complementary detection for spreads referencing `actions` on `<Modal>`:

```yaml
- ruleID: sd-modal-actions-spread-pattern
  labels:
  - source=semver-analyzer
  - change-type=api
  - package=@patternfly/react-core
  - family=Modal
  effort: 3
  category: mandatory
  description: Modal actions prop passed via spread — migrate to <ModalFooter>
  message: |-
    <Modal> no longer accepts an `actions` prop. The spread pattern
    `{...(actions && { actions })}` must be replaced with a
    <ModalFooter> child component.

    Before:
      <Modal {...(actions && { actions })}>

    After:
      <Modal>
        ...
        {actions && <ModalFooter>{actions}</ModalFooter>}
      </Modal>

    Add ModalFooter to the import from '@patternfly/react-core'.
  when:
    frontend.referenced:
      pattern: ^actions$
      location: JSX_SPREAD_MEMBER
      component: ^Modal$
      from: '@patternfly/react-core'
```

**Note:** This depends on whether the static analyzer supports a `JSX_SPREAD_MEMBER` location type (or equivalent) that can resolve object spreads on JSX elements. If not, this rule isn't expressible in the current grammar and the fix-guidance improvement (change 1) becomes even more important — the LLM-assisted fixer needs clear enough instructions to handle this pattern when it encounters it during file-level fixes triggered by other Modal rules.

#### 4. Consider a post-migration lint validation rule (optional)

If the tooling supports post-fix validation passes, add a check: after applying Modal migration fixes, scan for component props interfaces that include `actions?: React.ReactNode[]` where the `actions` variable is destructured but has no JSX reference. This catches cases where the detection rule fired (or didn't) but the fix was incomplete.

### Summary of Root Causes

| Layer | What went wrong |
|---|---|
| **Rule detection** | `JSX_PROP` location doesn't match the `{...(actions && { actions })}` spread pattern — only catches `<Modal actions={...}>` |
| **Rule message** | `actions` listed under "handle manually" instead of being mapped to `<ModalFooter>` |
| **Fix-guidance** | `confidence: low`, generic "find alternative" text with no before/after example — gives the LLM no concrete transformation to apply |
| **Fix-strategies** | `LlmAssisted` strategy delegates entirely to the LLM, which can produce inconsistent results across files with the same pattern when guidance is vague |
| **No post-fix validation** | No pass to detect props that were disconnected during migration (e.g., unused `actions` variable after Modal restructuring) |
