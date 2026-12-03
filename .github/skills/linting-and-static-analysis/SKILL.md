---
name: linting-and-static-analysis
description: "ESLint flat-config rules that are a real CI gate vs. SonarLint editor-only diagnostics that are not, how to fix each category, and exactly where suppression comments must be placed to work. Use after writing or editing any .ts/.tsx file in this repository, before considering the change done."
---

# Linting & Static Analysis (library-internal)

Applies to any `.ts`/`.tsx` file under `src/` or `scripts/`. There are two independent diagnostic
sources in this repo with different authority — treat them differently, don't conflate them.

## The real gate: `eslint.config.js`

- `eslint.config.js` (flat config) is the **sole authoritative** lint configuration, run via
  `npm run lint` (`eslint .`) and enforced in CI (`.github/workflows/quality-checks.yml`). It
  currently enforces, among the recommended `js`/`typescript-eslint`/`react-hooks` rule sets:
  `complexity` (max 15 per function), `max-lines` (max 1000 per file), `curly`, `consistent-return`,
  `no-duplicate-imports`, `no-console` (warn).
- A legacy `.eslintrc.json` also exists in the repo but is **not** wired into `npm run lint`, the
  editor, or CI — treat any `sonarjs`/`jsx-a11y`/`prettier` rule references in it as inactive.
- After writing or editing any `.ts`/`.tsx` file: run `npm run lint` (or `npx eslint <path>` for a
  faster targeted check) and `npm run type-check`. Fix real errors by refactoring (extract pure
  helpers/sub-components to cut complexity — see the
  [component-architecture skill](../component-architecture/SKILL.md#complexity-budget)) rather than
  suppressing.
- When a rule genuinely cannot/should not be satisfied for one specific line, suppress it narrowly:
  `// eslint-disable-next-line <rule-name> -- <short reason>` (see `Combobox.tsx`, `ContextMenu.tsx`,
  `Popover.tsx`, `SortableList.tsx`, `logger.ts`, `types.ts` for examples). Never disable a rule
  file-wide or repo-wide.

## The non-gate that still must be checked: SonarLint / `get_errors`

The editor surfaces SonarQube-style diagnostics (e.g. `typescript:S6759` "mark props read-only",
`typescript:S6819` "use `<dialog>` instead of role=dialog") that do **not** trace back to
`eslint.config.js` — they don't appear in `npm run lint` output and aren't part of the CI gate.
That does NOT make them noise to ignore:

- Run `get_errors` on any file you just authored/edited as a mandatory final check, in addition to
  `npm run lint`/`npm run type-check` — it surfaces real, reproducible issues that the ESLint gate
  alone misses.
- Write code that avoids the common ones from the first draft, instead of authoring then reworking:
  - **Readonly props (`S6759`):** every component function that destructures its props directly in
    the signature must type that parameter `Readonly<FooProps>`, not bare `FooProps`.
  - **`role="dialog"` (`S6819`):** avoid adding `role="dialog"` to a non-`<dialog>` element unless
    there's a genuine technical reason the native `<dialog>` element can't be used (e.g. a
    draggable/swipeable popup, a non-modal mode, snap points) — and if so, document the reason in a
    one-line comment (see Code comments skill) rather than silently accepting the diagnostic.
- If a message only fires on the file you currently have open/just edited but not on an equivalent,
  untouched file with the same pattern (e.g. `Modal.tsx`'s own `role="dialog"`), that's expected —
  this is live, per-file editor analysis, not a repo-wide scan; it is still worth fixing if it's
  cheap to fix, but don't contort the code trying to chase down why an untouched sibling file isn't
  also flagged.

### `NOSONAR` placement — the one non-obvious gotcha

For a multi-line JSX element (an opening tag spanning several lines), SonarLint anchors the
diagnostic to the **start of the opening tag**, not the line of the specific attribute that
triggered it. Verified by direct testing:

```tsx
// Does NOT suppress — comment is on the role="dialog" line, but the diagnostic
// is anchored to the <div opening-tag line above it.
<div
    {...rest}
    role="dialog" // NOSONAR
/>

// DOES suppress — comment is on the opening-tag line itself.
<div // NOSONAR: draggable modal/non-modal drawer; native <dialog> can't support
     // swipe-to-dismiss, snap points, or modal={false}
    {...rest}
    role="dialog"
/>
```

Always verify a `NOSONAR` actually suppressed the diagnostic by re-running `get_errors` on the file
afterward — don't assume placement worked just because the comment compiles.

## Enforcement

| Rule                                                              | Enforced by                                     |
| -------------------------------------------------------------------- | ---------------------------------------------------- |
| `complexity`, `max-lines`, `curly`, `consistent-return`, etc.         | `eslint.config.js` via `npm run lint` (CI-gated)      |
| Type correctness                                                      | `npm run type-check` (CI-gated)                       |
| Readonly props, `role="dialog"`, other SonarLint-only messages        | `get_errors` (editor-only, NOT CI-gated, but still fix) |
| `.eslintrc.json`'s `sonarjs`/`jsx-a11y`/`prettier` rule references     | nothing — inactive, historical                         |
