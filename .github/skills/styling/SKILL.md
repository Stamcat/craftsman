---
name: styling
description: "Sass, design-token, and cascade-layer conventions for styling components inside @stamcat/craftsman itself. Use when writing or editing any .scss file, or any className/style logic, under src/."
---

# Craftsman Styling (library-internal)

Applies to Craftsman's own source (`src/components/**/*.scss`, `src/styles/**`). This is the
opposite audience from the `craftsman-style-utilities` skill under `skills/`, which tells a
*consuming app* how to style around a Craftsman component from the outside.

## Plain Sass, not CSS Modules/Tailwind/CSS-in-JS

- Components `import "./{Name}.scss"` directly as a global side-effect import.
- Class names are lowercase-kebab (`.avatar`, `.avatar-badge`, `.avatar--circle`), even though the
  component's file/folder is PascalCase (`Avatar.tsx` → `.avatar`).
- Prefer one meaningful root class per component and style descendants via semantic-element
  nesting rather than a class on every element — see the "General Sass Guidance" section of the
  `craftsman-style-utilities` skill for the full rationale and a before/after example. A component
  root class is itself a public styling hook a consumer may target, so it still needs a stable,
  predictable name even though extra descendant classes should stay minimal.
- Modifier classes follow a loose BEM shape (`--modifier` on the block, `block-element` for
  genuinely reusable sub-parts) — see `Avatar.scss`'s `.avatar--circle`/`.avatar-badge--online` for
  the reference pattern. Don't invent a different naming scheme per component.

## Cascade layer — required for every component stylesheet

- Layer order is declared once, package-wide: `cf-base, cf-component, cf-theme` (see the Tailwind
  consumers section of the root `AGENTS.md`). Never redeclare this order from component code.
- Every component `.scss` file wraps its rules in `@layer cf-component { ... }` — see
  `Avatar.scss`. Skipping this means the component's unlayered CSS would always beat
  `ThemeProvider`'s layered `theme.components` overrides regardless of load order, breaking
  runtime theming for that component.

## Design tokens and utility functions, never literals

- `@use "../../styles/utilities/_functions" as u;` at the top of the component's `.scss`, then
  reach for `u.color(name)` / `u.width(key[, multiplier[, unit]])` / `u.breakpoint(key)` instead of
  a literal hex color, hardcoded px spacing value, or hand-written `@media` query. Full function
  reference (valid `width()` keys, the `gutter` vs `column` distinction, registering custom
  `width()`/`color()` keys, `scale()`) lives in the `craftsman-style-utilities` skill — read that
  before introducing a new spacing/color value, don't re-derive it from scratch.
- The multiplier passed to `u.width()` must reduce to a clean, human-readable fraction (`0.25`,
  `0.5`, `0.75`, `1`, `1.5`, `2`, ...). If a design value doesn't reduce cleanly, use the literal
  px value directly rather than forcing it through `width()`.
- Always pair a background token with its matching foreground/text token — never mix an arbitrary
  other text token with a given background.

## Size-scaling CSS variables

See the [component-architecture skill](../component-architecture/SKILL.md#size-scaling-pattern)
for the full TS-side pattern. On the SCSS side: do all magnitude math via
`calc(<base-value> * var(--{component}-size[-scale], 1))`, and only hand-write per-size overrides
for properties that are NOT a linear function of the scale (square dimensions, border-radius
clamps, etc.).

## Don't add a class you don't need

A class only earns its place when it's actually referenced from TS/JS, or disambiguates siblings
of the same tag. Don't add a wrapper `<div>`/extra class purely to have "somewhere to hang a
style" — nest on the semantic element first.

## Enforcement

| Rule                                                      | Enforced by                                               |
| ----------------------------------------------------------- | ------------------------------------------------------------- |
| Compiles without Sass errors                                 | `npm run build` (`vite build` compiles all `.scss`)            |
| `@layer cf-component` wrap, token usage, no stray literals   | review (not machine-enforced)                                  |
