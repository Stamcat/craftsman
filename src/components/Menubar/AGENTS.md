# Menubar — Agent Usage Notes

Import:

```tsx
import { Menubar } from "@stamcat/craftsman/Menubar";
```

## When to use this (read before reaching for it)

A visually persistent, horizontal row of menus (File/Edit/View-style) common in desktop
applications, for quick access to a consistent set of commands. Each entry in `menus` renders its
own trigger button plus its own click-opened menu — only one menu is open at a time, hovering
another trigger while a menu is open switches straight to it, and arrow keys move between
triggers/menus. Use `Dropdown` instead when you only need a single action menu anchored to one
trigger, not a row of several.

**`Menubar` vs. `NavigationMenu`** — both are a horizontal trigger row with a floating panel, but
for different jobs:

- **Semantics**: `Menubar` renders `role="menubar"`/`role="menu"`, for running app commands
  (File/Edit/View). `NavigationMenu` renders a `<nav>` landmark of links, for going to pages/sections.
- **Panel content**: `Menubar`'s panel is a structured `MenubarItem[]` menu with full arrow-key
  navigation, checkboxes, radio groups, separators, headings, and one level of nested submenus.
  `NavigationMenu`'s panel is unstructured — a plain `ReactNode` or a simple grid of link cards, with
  no internal keyboard navigation (panel links are just normal tab stops).
- **Leaf entries**: every `Menubar` entry is a trigger that opens a menu. `NavigationMenu` items can
  skip the panel entirely and just be a plain link.

Reach for `Menubar` for a desktop-app-like command bar. Reach for `NavigationMenu` for a
marketing/site header where entries are links and panels are mega-menus.

Props:

- `menus: MenubarMenu[]` — required.
- `className?`, `style?` — applied to the outer `role="menubar"` wrapper.

`MenubarMenu`:

- `id?: string` — stable key; falls back to index.
- `label: React.ReactNode` — the trigger button's content.
- `items: MenubarItem[]`
- `disabled?: boolean`

`MenubarItem` (identical shape to `ContextMenuItem`/`DropdownItem`):

- `id?: string` — stable key; falls back to index.
- `label?: React.ReactNode`
- `icon?: React.ReactNode` — rendered before the label.
- `shortcut?: React.ReactNode` — right-aligned keyboard hint text (e.g. `"⌘T"`); purely decorative.
- `onClick?: () => void`
- `disabled?: boolean`
- `danger?: boolean` — styles the item (e.g. "Delete") in the error color.
- `separator?: boolean` — renders a divider; all other fields on this entry are ignored.
- `heading?: boolean` — renders `label` as a non-interactive section heading; all other fields ignored.
- `checked?: boolean` + `onCheckedChange?: (checked: boolean) => void` — renders as a checkbox item;
  toggling keeps the menu open.
- `radioGroup?: { value: string; onValueChange: (value: string) => void; options: { value: string; label: React.ReactNode; disabled?: boolean }[] }` —
  renders an exclusive-choice radio group in place of this entry; selecting an option keeps the menu open.
- `items?: MenubarItem[]` — nested items rendered as a one-level-deep submenu that opens on hover,
  `ArrowRight`, or `Enter`.

Behavior notes:

- Only one top-level menu is open at a time; clicking its own open trigger closes it.
- Hovering a different trigger while a menu is already open switches the open menu to the hovered
  one (standard menubar behavior) — hovering when no menu is open does nothing.
- Roving tabindex across triggers: `ArrowLeft`/`ArrowRight` move focus between triggers (and, if a
  menu is open, switch which one is open); `ArrowDown`/`Enter`/`Space` open the focused trigger's
  menu; `ArrowUp` opens it with the last item focused.
- Inside an open menu: `ArrowUp`/`ArrowDown` move the active item (skipping disabled items,
  headings, and separators), `Enter`/`Space` activates it, `Escape` or an outside click closes the
  menu and returns focus to its trigger.
- Supports one level of hover/`ArrowRight`-opened submenu nesting via `items[].items`, same as
  `ContextMenu`.

Example:

```tsx
<Menubar
    menus={[
        {
            label: "File",
            items: [
                { label: "New Tab", shortcut: "⌘T" },
                { separator: true },
                { label: "Print", shortcut: "⌘P" },
            ],
        },
        {
            label: "View",
            items: [
                { label: "Show Bookmarks Bar", checked: showBookmarks, onCheckedChange: setShowBookmarks },
            ],
        },
    ]}
/>
```
