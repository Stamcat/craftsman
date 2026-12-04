# NavigationMenu — Agent Usage Notes

Import:

```tsx
import { NavigationMenu } from "@stamcat/craftsman/NavigationMenu";
```

## When to use this (read before reaching for it)

A horizontal row of website navigation links, where any entry can either navigate directly (`href`)
or open a floating panel (`content`) instead — a `ReactNode` for a fully custom mega-menu layout, or
an array of `NavigationMenuLink`s for a ready-made grid of link cards. Only one panel is open at a
time; hovering another trigger while a panel is open switches straight to it, and arrow keys move
focus between top-level entries.

**`NavigationMenu` vs. `Menubar`** — both are a horizontal trigger row with a floating panel, but
for different jobs:

- **Semantics**: `NavigationMenu` renders a `<nav>` landmark of links, for going to pages/sections.
  `Menubar` renders `role="menubar"`/`role="menu"`, for running app commands (File/Edit/View).
- **Panel content**: `NavigationMenu`'s panel is unstructured — a plain `ReactNode` or a simple grid
  of link cards, with no internal keyboard navigation (panel links are just normal tab stops).
  `Menubar`'s panel is a structured `MenubarItem[]` menu with full arrow-key navigation, checkboxes,
  radio groups, separators, headings, and one level of nested submenus.
- **Leaf entries**: `NavigationMenu` items can skip the panel entirely and just be a plain link
  (`href` with no `content`). Every `Menubar` entry is a trigger that opens a menu.

Reach for `NavigationMenu` for a marketing/site header where entries are links and panels are
mega-menus. Reach for `Menubar` for a desktop-app-like command bar. Use `Breadcrumb` instead of
either for a single trail of ancestor links.

Props:

- `items: NavigationMenuItem[]` — required.
- `ariaLabel?: string` — accessible label for the wrapping `<nav>` landmark. Defaults to `"Main"`.
- `className?`, `style?` — applied to the outer `<nav>`.

`NavigationMenuItem`:

- `id?: string` — stable key; falls back to index.
- `label: React.ReactNode` — the link/trigger's content.
- `href?: string` — renders this entry as a plain `<a>` instead of a trigger+panel. Ignored when
  `content` is set.
- `onClick?: () => void`
- `active?: boolean` — styles the entry as the current page/section.
- `disabled?: boolean`
- `content?: React.ReactNode | NavigationMenuLink[]` — opens a floating panel on click/hover. An
  array renders as a grid of link cards (see `NavigationMenuLink` below); a `ReactNode` renders
  as-is, for a fully custom mega-menu layout.

`NavigationMenuLink` (only used when `content` is an array):

- `id?: string` — stable key; falls back to index.
- `label: React.ReactNode`
- `href?: string`
- `onClick?: () => void`
- `icon?: React.ReactNode`
- `description?: React.ReactNode` — short supporting copy rendered under `label`.

Behavior notes:

- Entries without `content` are plain links — no panel, no special keyboard handling beyond the
  shared roving-focus row.
- Only one panel is open at a time; clicking its own open trigger closes it.
- Hovering a different trigger while a panel is already open switches the open panel to the hovered
  one — hovering when no panel is open does nothing.
- Roving tabindex across top-level entries: `ArrowLeft`/`ArrowRight` move focus; `ArrowDown`/`Enter`/`Space`
  open the focused trigger's panel; `Escape` or an outside click closes the open panel and returns
  focus to its trigger.
- Panel content (whether the built-in grid or custom `ReactNode`) is not itself a keyboard-navigable
  menu (no `role="menu"`/roving items inside) — links inside behave like ordinary page links,
  reachable via `Tab`. Use `Menubar`/`Dropdown` instead if you need `menuitem`-style arrow-key
  navigation within the panel.

Example:

```tsx
<NavigationMenu
    items={[
        { label: "Home", href: "/", active: true },
        {
            label: "Products",
            content: [
                { label: "Analytics", href: "/products/analytics", description: "Track usage and trends." },
                { label: "Automation", href: "/products/automation", description: "Build no-code workflows." },
            ],
        },
        { label: "Pricing", href: "/pricing" },
    ]}
/>
```
