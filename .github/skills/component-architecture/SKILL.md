---
name: component-architecture
description: "Folder structure, export wiring, prop API shape, size-scaling, and documentation requirements for building components inside @stamcat/craftsman itself. Use when adding a new component, or changing an existing component's folder layout, exports, or public API."
---

# Craftsman Component Architecture (library-internal)

Applies to `src/components/`, `src/styles/`, and `src/utilities/` — i.e. Craftsman's own source,
not a consuming app's code. The root [AGENTS.md](../../../AGENTS.md) and `skills/craftsman-*`
tell a *consuming app* how to use a published component; this skill (and its siblings under
`.github/skills/`) tells a contributor/agent how to *build* one.

## Folder-per-component, flat (no atomic-design levels)

- Every component gets its own folder directly under `src/components/{Name}/` — PascalCase,
  matching the component name. There is no `atoms/`/`molecules/`/`organisms/` nesting in the
  component source tree (unlike `src/stories/`, see Documentation below, which IS organized that
  way for story classification only).
- A component folder holds, at minimum: `{Name}.tsx` and `AGENTS.md`. Add `{Name}.scss` only if the
  component needs its own styles beyond what `src/styles/global/components/` already provides.
- Use named exports only (`export const Foo: React.FC<FooProps> = ...`), never a default export.

## Wiring a new component into the build (exact pattern required)

1. Add one line to `src/components/index.ts`: `export { Foo } from "./Foo/Foo";`
2. `scripts/buildPackage.ts`'s `getComponentExports()` regex-scans that barrel file at build time
   to auto-generate `./Foo`'s subpath entry in `dist/package.json`'s `exports` map. The regex is:
   `^\s*export\s*\{\s*([A-Za-z0-9_]+)\s*\}\s*from\s*["'][^"']+["'];?\s*$` — it only matches a line
   whose braces contain **exactly one** identifier.
3. **Hard rule, verified against the actual regex:** a multi-name export line —
   `export { Avatar, AvatarGroup } from "./Avatar/Avatar";` — does **not** match at all (the comma
   breaks the single-identifier capture), so neither `Avatar` nor `AvatarGroup` gets picked up by
   `getComponentExports()`. A companion export (`{Name}Group`, or any second named export sharing a
   module with the main component) silently gets no subpath entry of its own in the generated
   `exports` map. If a new component needs a second named export from the same file, give it its
   own single-name `export { ... } from "..."` line in `src/components/index.ts` rather than
   combining it onto the main component's line, or confirm with the user that the existing
   `Avatar`/`AvatarGroup`/`Bubble`/`BubbleGroup` precedent (shared, unmatched export line) is an
   accepted latent gap before repeating that pattern for a new component.
4. Only touch `exports.ts`/`vite.config.ts` when adding an entire new subsystem that isn't a
   component rendered from the component barrel (e.g. a new top-level `EXPORTS` key like `Styles`
   or `Utilities`). A new visual component never needs this.
5. Verify the wiring actually worked by running `npm run build` and checking that
   `dist/package.json`'s `exports` map contains the new `./Foo` entry — don't assume the regex
   matched just because the line "looks right."

## Props-based API; data-driven arrays for list-shaped content

- Default to a single component with named props for each semantic slot (`header`, `footer`,
  `title`, `description`, etc.) rather than a family of sub-components a consumer must import and
  assemble as JSX children.
- When a prop's content is a list of enumerable, typeable items (not open-ended children), take a
  single array prop instead of exported sub-components — see `Accordion`'s `items` and `Select`'s
  `options`. Name the prop for what it holds, not `children`.
- Compound/"Group" companion exports (`AvatarGroup`, `BubbleGroup`) are the accepted exception,
  used when several instances of the main component need to render together with shared layout
  (overlap, stacking) that doesn't fit a single component's own props. Keep this pattern rare —
  reach for a data-driven array prop on the main component first.
- Inherit the underlying native element's prop type via
  `React.ComponentPropsWithoutRef<"element">` and extend only with the new props the component
  adds — don't redeclare native props by hand.

## Accessible strings must be overridable props (i18n)

Never hardcode an English string passed to `aria-label`, `aria-description`, or any other
user-facing accessibility/text attribute — it must come from a prop so a consuming app can supply
a translated value. Two accepted shapes, by number of strings the component needs:

- **One string** (e.g. `NavigationMenu`'s nav landmark, `Modal`'s dialog label): a single optional
  prop — `ariaLabel?: string` (or `"aria-label"?: string` when inheriting straight from the native
  attribute, see `Progress`) — defaulted with `??` at the point of use:
  `aria-label={ariaLabel ?? "Main"}`.
- **Multiple strings** (e.g. `Pagination`'s first/prev/next/last, `Sidebar`'s collapse/expand
  toggle, `SortableList`'s per-item label): a single optional `labels?: { ... }` object prop, one
  key per string, each defaulted independently with `??` where it's consumed (see `Pagination`,
  `Carousel`, `TimePicker`, `Sidebar`, `SelectWheel`, `InputOTP`, `DateTimePicker`,
  `SortableList`/`ListItem`). Prefer a small `resolveLabels()`/`resolveToggleLabel()`-style module-level
  helper when more than one derived label needs the same fallback logic, rather than repeating
  `labels?.x ?? "..."` inline at every call site.

Pick `ariaLabel` only when the component truly has exactly one overridable string today — if a
second one is ever added, migrate to `labels?: {...}` rather than stacking more single-purpose
`xLabel?: string` props side by side.

## Size-scaling pattern

For any component that needs a numeric scale/size prop (`Button.size`, `Toggle.width`,
`Avatar.size`):

1. Normalize/clamp the incoming number once (e.g. `Math.min(10, Math.max(0.1, size))`).
2. Set exactly one CSS custom property via inline `style` (e.g. `--btn-size`, `--avatar-size-scale`),
   only when the prop is actually provided.
3. Do all magnitude math (`calc(<base> * var(--btn-size))`) in the component's SCSS — never compute
   derived pixel/rem values in TS/JS.

## Callback refs must have a stable identity

Never pass an inline-created function as a `ref` — e.g. `ref={makeCallback(index)}`, or any other
expression that returns a new function on every render (a `useState` setter like `ref={setEl}` is
fine; its identity never changes). If the ref's identity changes every render, React detaches the
old ref (calling it with `null`) and attaches the new one (calling it with the element) on *every*
render. If that callback's body calls `setState`, the `null` call alone changes state and
re-triggers a render, which creates a new callback identity again — an infinite loop
("Maximum update depth exceeded"). This is especially easy to hit when a list needs one ref
callback per item (e.g. `ref={setTriggerEl(index)}` inside a `.map()`). Fix by memoizing one stable
callback per key — but **not** via a `useRef(new Map())` cache read/written during render; React
Compiler flags that as "Cannot access refs during render" (`react-hooks/refs`). Instead use
`useMemo(() => items.map((_, i) => makeCallback(i, stableSetState)), [items.length])`, with the
callback-constructing function defined at module scope (not inline in the component) to avoid
`sonarjs/no-nested-functions`, and depend on the item *count* rather than the array itself
(silence the resulting `react-hooks/exhaustive-deps` warning with a one-line reason).

## Readonly props (required, not optional)

Every component function that destructures its props directly in the signature must type that
parameter as `Readonly<FooProps>` (`function Foo({ a, b }: Readonly<FooProps>)`), not a bare
`FooProps`. This satisfies SonarLint's `S6759` rule (flagged live in the editor even though it's
not part of `eslint.config.js` — see the [linting-and-static-analysis skill](../linting-and-static-analysis/SKILL.md))
and should be written this way from the first draft, not fixed reactively after the fact.

## Complexity budget

`eslint.config.js` enforces `complexity: ["error", 15]` per function. When a component's main
render function is approaching or exceeding this, extract:

- Pure, stateless logic into module-level helper functions above the component (see
  `Drawer.tsx`'s `resolveSnapHeight`/`clampSwipeOffset`/`getDrawerAriaProps`-style helpers).
- Self-contained presentational pieces into small internal sub-components in the same file (see
  `Drawer.tsx`'s `DrawerHeaderSection`/`DrawerOverlay`/`DrawerCloseButton`) when a conditionally
  rendered chunk of JSX can stand alone.

Do this proactively while authoring, rather than writing one large function and refactoring only
after `npm run lint` fails.

## Documentation requirements (every new or changed component)

1. `src/components/{Name}/AGENTS.md` — single source of truth for that component's import path,
   props, behavior notes, and usage examples (consuming-app audience). See `Button/AGENTS.md` for
   the reference layout.
2. `skills/craftsman-component-usage/SKILL.md` — add the import line to "What This Package
   Currently Exports" and a row to the Component Index table.
3. Root `AGENTS.md`'s Quick Reference import list.
4. A Storybook story under `src/stories/{atoms|molecules|organisms|templates|quarks}/{Name}.stories.tsx`
   — this classification is for story organization only and does NOT mirror the flat
   `src/components/{Name}/` source layout. Pick the folder by the component's actual complexity
   (simple primitives → `atoms`, composed interactive components → `molecules`, etc.), matching
   the existing stories as precedent rather than inventing a new tier.
5. The JSDoc comment directly above the component's main exported function/const — see the
   [code-comments skill](../code-comments/SKILL.md) for why this one comment is exempt from the
   one-line cap that applies to every other comment in the file.

## Enforcement

| Rule                                          | Enforced by                                                  |
| ---------------------------------------------- | -------------------------------------------------------------- |
| Subpath export wiring (single-name line shape) | `scripts/buildPackage.ts` (`getComponentExports()` regex) + `npm run build` |
| Complexity ≤ 15, `max-lines` ≤ 1000            | `eslint.config.js` via `npm run lint`                          |
| Readonly destructured props (`S6759`)          | SonarLint editor diagnostics (`get_errors`) — not `npm run lint` |
| Type correctness of props/exports              | `npm run type-check`                                            |

Folder layout, the props-vs-compound-component choice, the size-scaling pattern, and the
documentation checklist aren't machine-enforced — check for them in review.
