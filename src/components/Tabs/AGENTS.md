# Tabs — Agent Usage Notes

Import:

```tsx
import { Tabs } from "@stamcat/craftsman/Tabs";
```

## When to use this (read before reaching for it)

A set of mutually-exclusive content panels, switched by a row (or column) of triggers — use it when
only one panel's content should be visible/mounted-visible at a time. Not for navigating between
whole pages/routes (use `NavigationMenu`), and not for a dropdown/menu of actions (use `Dropdown`/`Menubar`).

Props:

- `items: TabItemType[]` — required.
- `value?: string` — controlled active tab id. Omit to let `Tabs` manage its own state.
- `defaultValue?: string` — initial active tab id when uncontrolled. Defaults to the first
  non-disabled item.
- `onChange?: (value: string) => void` — called whenever the active tab changes (click or keyboard).
- `orientation?: "horizontal" | "vertical"` — defaults to `"horizontal"`. Also controls which arrow
  keys move focus between triggers (Left/Right vs. Up/Down); Home/End always jump to the first/last
  enabled tab.

`TabItemType`:

- `id?: string` — stable identity; falls back to index.
- `label: React.ReactNode` — trigger content.
- `content: React.ReactNode` — panel content.
- `disabled?: boolean` — skips this tab in keyboard navigation and blocks activation.

Behavior notes:

- Follows the WAI-ARIA Tabs pattern: `role="tablist"` containing `role="tab"` triggers, each
  `aria-controls`-linked to a `role="tabpanel"`. Only the active trigger is in the tab order
  (`tabIndex={0}`); others are `tabIndex={-1}` and reachable via arrow keys (roving tabindex).
- Moving focus with the arrow keys activates the newly-focused tab immediately (no separate
  "select" step) — this matches the standard ARIA tabs behavior, not a manual-activation variant.
- All panels render in the DOM; inactive ones are hidden via the `hidden` attribute rather than
  unmounted, so panel state (e.g. form inputs) is preserved across tab switches.

Example:

```tsx
<Tabs
    items={[
        { label: "Account", content: <AccountForm /> },
        { label: "Billing", content: <BillingForm /> },
        { label: "Danger zone", content: <DangerZone />, disabled: !isAdmin },
    ]}
/>
```
