# Sidebar — Agent Usage Notes

Import:

```tsx
import { Sidebar } from "@stamcat/craftsman/Sidebar";
```

## When to use this (read before reaching for it)

A persistent, collapsible navigation rail for an app shell — it stays in normal document flow (no
backdrop, no focus trap) and collapses to a fixed-width icon-only rail rather than disappearing.
This is a fundamentally different interaction model from `Drawer`:

| | `Sidebar` | `Drawer` |
| --- | --- | --- |
| Lives in | Normal layout flow, always present | A portal, overlaid above the page |
| "Closed" state | Collapses to an icon-only rail (still visible) | Unmounts/hides entirely |
| Backdrop / focus trap | None | Yes (unless `modal={false}`) |
| Dismissal | N/A — toggled via its own button or `onCollapsedChange` | Escape, outside-press, swipe |
| Typical use | App shell's permanent nav rail | Transient panel (settings, forms, mobile nav) |

If you need a slide-over panel that can fully disappear, use `Drawer` with
`swipeDirection="left"`/`"right"` and `modal={false}` instead.

Props:

- `items: SidebarItemType[]` — required. One level of nesting is supported (`items[].items`) for
  grouped sections; nested items are hidden while collapsed.
- `header?`, `footer?: React.ReactNode | ((collapsed: boolean) => React.ReactNode)` — pass a
  function to render different content (e.g. a smaller logo mark) while collapsed.
- `collapsed?: boolean` — controlled collapsed state. Omit to let `Sidebar` manage its own state.
- `defaultCollapsed?: boolean` — initial collapsed state when uncontrolled.
- `onCollapsedChange?: (collapsed: boolean) => void`
- `collapsible?: boolean` — renders the built-in collapse/expand toggle button. Defaults to `true`.
  Set to `false` and drive `collapsed`/`onCollapsedChange` yourself if the toggle lives elsewhere
  (e.g. in an app header).
- `side?: "left" | "right"` — defaults to `"left"`.
- `width?: number | string` — expanded width (number = px). Defaults to `256`.
- `collapsedWidth?: number | string` — collapsed rail width (number = px). Defaults to `64`.

`SidebarItemType`:

- `id?: string` — stable identity; falls back to index.
- `icon?: React.ReactNode`, `label: React.ReactNode`.
- `href?: string` — renders an `<a>`; omit to render a `<button>` and use `onClick` instead.
- `onClick?: () => void`, `active?: boolean`, `disabled?: boolean`.
- `items?: SidebarItemType[]` — one level of nested children, rendered indented under this item.

Behavior notes:

- No cookie/localStorage persistence is built in (unlike shadcn's `sidebar`, which persists
  collapsed state via a cookie for SSR). If you need the collapsed state to survive reloads, store
  it yourself and pass it back in as the controlled `collapsed` prop.
- Collapsing hides nested-item groups entirely rather than rendering them in a popover — expand the
  sidebar to reach nested items. Top-level items still show their icon and a `title` tooltip
  (when `label` is a plain string) while collapsed.
- The built-in toggle (shown when `collapsible` is `true`) renders at the top of the sidebar,
  beside the `header` slot, as a static panel icon (`LuPanelLeft`/`LuPanelRight` depending on
  `side`) rather than a rotating chevron.

Example:

```tsx
const [collapsed, setCollapsed] = useState(false);

<Sidebar
    collapsed={collapsed}
    onCollapsedChange={setCollapsed}
    header={(isCollapsed) => (isCollapsed ? <Logo compact /> : <Logo />)}
    items={[
        { icon: <FaHome />, label: "Home", href: "/", active: true },
        {
            icon: <FaGear />,
            label: "Settings",
            items: [
                { label: "Profile", href: "/settings/profile" },
                { label: "Billing", href: "/settings/billing" },
            ],
        },
    ]}
/>
```
