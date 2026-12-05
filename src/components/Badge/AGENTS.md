# Badge — Agent Usage Notes

Import:

```tsx
import { Badge } from "@stamcat/craftsman/Badge";
```

Similar to shadcn's `Badge`, but with first-class support for a leading icon, a trailing remove
button, and an "add" trigger mode — the filter-chip/tag-input patterns shadcn's `Badge` alone
doesn't cover.

Props:

- Inherits all native `<span>` props (or `<button>` props when `onAdd` is set — see below).
- `children: React.ReactNode` — the badge's label.
- `variant?: "default" | "info" | "success" | "warning" | "error" | "outline"` (default: `"default"`)
- `size?: number` — scale multiplier (0.1-10), clamped; affects padding and font size. default = `1` (same convention as `Button`/`Checkbox`/`Avatar`)
- `icon?: React.ReactNode` — leading icon. Ignored when `onAdd` is set (the add icon takes its place unless `icon` overrides it).
- `onRemove?: (e) => void` — renders a trailing `×` button that calls this handler. Ignored when `onAdd` is set.
- `removeLabel?: string` — accessible label for the remove button. default = `` `Remove ${children}` `` when `children` is a string, else `"Remove"`.
- `onAdd?: (e) => void` — renders the **entire badge as a `<button>`** (e.g. "+ Add label"), with a leading `+` icon by default. Takes priority over `onRemove` — a badge can't be both static-with-remove and an add-trigger at once.
- `disabled?: boolean` — dims the badge and disables its remove/add button.

Behavior notes:

- Three mutually-exclusive modes driven by props, not separate components: plain badge (no `onRemove`/`onAdd`), removable badge (`onRemove` set — renders a nested `<button>` inside the `<span>`), and add-trigger badge (`onAdd` set — the badge itself becomes the `<button>`).
- The remove button is always a real `<button>` with its own `aria-label`, never a bare icon with a click handler, so it stays keyboard/screen-reader accessible.

Example:

```tsx
<Badge variant="info">Beta</Badge>
<Badge icon={<FaTag />}>Billing</Badge>
<Badge variant="outline" onRemove={() => removeFilter(id)}>{filterLabel}</Badge>
<Badge variant="success" size={0.8} onRemove={() => removeTag(tag.id)}>{tag.name}</Badge>
<Badge onAdd={() => openAddLabelMenu()}>Add label</Badge>
```
