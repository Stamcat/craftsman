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
  currently enforces, among the recommended `js`/`typescript-eslint`/`react-hooks`/`sonarjs`/
  `jsx-a11y` rule sets plus `prettier/prettier`: `complexity` (max 15 per function), `max-lines`
  (max 1000 per file), `curly`, `consistent-return`, `no-duplicate-imports`, `no-console` (warn).
- `npm run lint` (and `npx eslint <path>`) is a decent signal but is **not** a complete substitute
  for `get_errors` — several `jsx-a11y` rules that are nominally in `eslint.config.js`'s
  `jsx-a11y.flatConfigs.recommended` (e.g. `no-autofocus`, `click-events-have-key-events`,
  `no-noninteractive-tabindex`) were observed NOT to fire via `npm run lint`/`npx eslint` on a file
  that `get_errors` flagged for exactly those rules. Don't assume a clean `eslint .` run means a file
  has no accessibility issues — always also run `get_errors` before considering a new component done.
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
  - **`autoFocus` prop (`jsx-a11y/no-autofocus`):** never pass the native `autoFocus` attribute to a
    DOM element, even to implement a component's own `autoFocus?: boolean` prop. Instead hold a
    `useRef` on the element and call `.focus()` from inside a mount-only `useEffect` (empty deps,
    with a one-line `eslint-disable-next-line react-hooks/exhaustive-deps -- <reason>` since the
    effect is intentionally mount-only) — see `Command.tsx`.
  - **Click handlers on non-interactive elements (`jsx-a11y/click-events-have-key-events`,
    `no-noninteractive-element-interactions`, `no-noninteractive-tabindex`):** an `<li>`/`<div>`
    with `onClick` needs a matching `onKeyDown` (handling `Enter`/`Space`) and `tabIndex={-1}` even
    when real keyboard navigation is driven elsewhere (e.g. by a sibling `<input>`'s `onKeyDown`, as
    in `Combobox.tsx`/`ContextMenu.tsx`/`Command.tsx`'s option rows) — add the handler/tabIndex from
    the first draft of any clickable row/option/menu-item element, not just a true interactive one.
  - **`role="separator"` on a non-`<hr>` element:** SonarLint prefers a real `<hr>`. When the element
    is a `<li>` inside a `role="listbox"`/`role="menu"` list (so an `<hr>` isn't valid list-item
    markup), this is an accepted, currently-unfixed diagnostic — see `ContextMenu.tsx`'s separator
    row for precedent; don't spend time trying to silence it differently than that existing file.
  - **Calling `setState` synchronously inside a `useEffect` body:** flagged when an effect exists
    only to re-derive/clamp some state value whenever another value changes (e.g. re-targeting an
    "active row" index when a filtered list changes). Prefer the "adjust during render" pattern
    already used in `Combobox.tsx` instead of an effect: keep a `useState` copy of the previous input,
    and if it differs from the current input *during the render body* (not inside `useEffect`), call
    both setters right there to re-derive the dependent state. See `Command.tsx`'s `useCommandState`
    for a second example of this pattern.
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
| `complexity`, `max-lines`, `curly`, `consistent-return`, `prettier/prettier`, etc. | `eslint.config.js` via `npm run lint` (CI-gated) |
| Type correctness                                                      | `npm run type-check` (CI-gated)                       |
| Readonly props, `role="dialog"`, `no-autofocus`, click/keyboard-handler parity, `role="separator"`, set-state-in-effect, other SonarLint-only messages | `get_errors` (editor-only, NOT CI-gated, but still fix — not reliably caught by `npm run lint` even when the underlying rule is nominally in `eslint.config.js`) |
