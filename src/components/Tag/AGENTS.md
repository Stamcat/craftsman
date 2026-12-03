# Tag — Agent Usage Notes

Import:

```tsx
import { Tag } from "@stamcat/craftsman/Tag";
```

Similar to shadcn's `Badge`, but with first-class support for a leading icon, a trailing remove
button, and an "add" trigger mode — the filter-chip/tag-input patterns `Badge` alone doesn't cover.

Props:

- Inherits all native `<span>` props (or `<button>` props when `onAdd` is set — see below).
- `children: React.ReactNode` — the tag's label.
- `variant?: "default" | "info" | "success" | "warning" | "error" | "outline"` (default: `"default"`)
- `size?: number` — scale multiplier (0.1-10), clamped; affects padding and font size. default = `1` (same convention as `Button`/`Checkbox`/`Avatar`)
- `icon?: React.ReactNode` — leading icon. Ignored when `onAdd` is set (the add icon takes its place unless `icon` overrides it).
- `onRemove?: (e) => void` — renders a trailing `×` button that calls this handler. Ignored when `onAdd` is set.
- `removeLabel?: string` — accessible label for the remove button. default = `` `Remove ${children}` `` when `children` is a string, else `"Remove"`.
- `onAdd?: (e) => void` — renders the **entire tag as a `<button>`** (e.g. "+ Add label"), with a leading `+` icon by default. Takes priority over `onRemove` — a tag can't be both static-with-remove and an add-trigger at once.
- `disabled?: boolean` — dims the tag and disables its remove/add button.

Behavior notes:

- Three mutually-exclusive modes driven by props, not separate components: plain tag (no `onRemove`/`onAdd`), removable tag (`onRemove` set — renders a nested `<button>` inside the `<span>`), and add-trigger tag (`onAdd` set — the tag itself becomes the `<button>`).
- The remove button is always a real `<button>` with its own `aria-label`, never a bare icon with a click handler, so it stays keyboard/screen-reader accessible.

Example:

```tsx
<Tag variant="info">Beta</Tag>
<Tag icon={<FaTag />}>Billing</Tag>
<Tag variant="outline" onRemove={() => removeFilter(id)}>{filterLabel}</Tag>
<Tag variant="success" size={0.8} onRemove={() => removeTag(tag.id)}>{tag.name}</Tag>
<Tag onAdd={() => openAddLabelMenu()}>Add label</Tag>
```
