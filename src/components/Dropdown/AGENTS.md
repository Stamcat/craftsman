# Dropdown — Agent Usage Notes

Import:

```tsx
import { Dropdown } from "@stamcat/craftsman/Dropdown";
```

## When to use this (read before reaching for it)

**Most things people call a "dropdown" are actually a single-value form field, not a menu.** If the
goal is "let the user pick one value from a list" (a form field, a filter, anything with a `value`/
`onChange` that could be wrong or required), use **`Select`** (short, fixed option lists) or
**`Combobox`** (long option lists that benefit from type-ahead filtering) instead. Those components
own the selected value, render it back into the trigger, and give you the native/accessible
single-select semantics for free.

Only reach for `Dropdown` when you're building an **action menu** anchored to a visible trigger
button — things that run a command or navigate, not things that set a form value. Typical cases:

- An overflow ("⋮") button that reveals row actions (Rename, Duplicate, Delete).
- A user/account menu (Profile, Settings, Sign out) anchored to an avatar button.
- A split-button's secondary actions.
- A toolbar button that reveals view/sort toggles (checkbox/radio items are fine here — those still
  represent "run this view-state-changing action", not a form value).

Use `ContextMenu` instead if the menu should open on **right-click** rather than a visible trigger —
the item shape is intentionally identical so you can swap between them.

| Component      | Picks a value for a form/filter? | Trigger        | Typeahead filtering | Use for |
|----------------|-----------------------------------|----------------|----------------------|---------|
| `Select`       | Yes                               | Click          | No                   | Short, fixed option lists; native `<select>` semantics |
| `Combobox`     | Yes                               | Click / typing | Yes                  | Long option lists where typing to filter helps |
| `Dropdown`     | **No** — runs actions, not a value| Click          | No                   | Action menus anchored to a visible button (overflow menu, account menu, split-button) |
| `ContextMenu`  | **No** — runs actions, not a value| Right-click    | No                   | Same as `Dropdown`, but opened via right-click instead of a trigger button |

Props:

- `trigger: React.ReactNode` — required. The element that opens the menu on click; typically a
  `Button` or an icon-only button. Wrapped in an internal `<button>`, so don't nest another
  interactive `<button>` directly as `trigger`'s root element.
- `items: DropdownItem[]` — required.
- `placement?: Placement` (from `@floating-ui/react-dom`, default: `"bottom-start"`)
- `open?: boolean` / `onOpenChange?: (open: boolean) => void` — controlled open state; omit both for
  uncontrolled (internally managed) open state.
- `className?`, `style?` — applied to the outer wrapper.

`DropdownItem`:

- `id?: string` — stable key; falls back to index.
- `label?: React.ReactNode`
- `icon?: React.ReactNode` — rendered before the label.
- `shortcut?: React.ReactNode` — right-aligned keyboard hint text (e.g. `"⌘K"`); purely decorative.
- `onClick?: () => void`
- `disabled?: boolean`
- `danger?: boolean` — styles the item (e.g. "Delete") in the error color.
- `separator?: boolean` — renders a divider; all other fields on this entry are ignored.
- `heading?: boolean` — renders `label` as a non-interactive section heading; all other fields ignored.
- `checked?: boolean` + `onCheckedChange?: (checked: boolean) => void` — renders as a checkbox item;
  toggling keeps the menu open.
- `radioGroup?: { value: string; onValueChange: (value: string) => void; options: { value: string; label: React.ReactNode; disabled?: boolean }[] }` —
  renders an exclusive-choice radio group in place of this entry; selecting an option keeps the menu open.

Behavior notes:

- Opens on trigger click or `Enter`/`Space`/`ArrowDown` while the trigger is focused.
- Keyboard: `ArrowUp`/`ArrowDown` move the active item (skipping disabled items, headings, and
  separators), `Enter`/`Space` activates it, `Escape` or an outside click closes the menu.
- Does not support nested submenus — if you need one level of hover-opened submenu, use `ContextMenu`
  (whose `items[].items` nests a submenu) even for a non-right-click trigger, or compose two
  `Dropdown`s manually.

Example:

```tsx
<Dropdown
  trigger={<Button variant="ghost">⋮</Button>}
  items={[
    { label: "Rename", onClick: () => rename() },
    { label: "Duplicate", onClick: () => duplicate() },
    { separator: true },
    { label: "Delete", danger: true, onClick: () => remove() },
  ]}
/>
```
