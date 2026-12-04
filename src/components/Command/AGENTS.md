# Command — Agent Usage Notes

Import:

```tsx
import { Command } from "@stamcat/craftsman/Command";
```

`Command` is a searchable command palette: typing filters grouped items, and a value is picked via
keyboard (arrow keys + Enter) or mouse. It always renders as a visible panel (search input + list) —
it does not manage its own open/close state or positioning. Render it inside `Modal` for a classic
"⌘K" command dialog, or embed it directly in a page/sidebar.

Props:

- `groups: { id?: string; heading?: React.ReactNode; items: CommandItem[] }[]` — required. Use a
  single group with no `heading` for an ungrouped/flat list.
- `placeholder?: string` (default: `"Type a command or search..."`)
- `emptyMessage?: string` (default: `"No results found."`) — shown when the typed query matches no items.
- `autoFocus?: boolean` (default: `true`) — focuses the search input on mount.
- `className?`, `style?` — applied to the outer wrapper.

`CommandItem`:

- `id?: string` — stable key; falls back to a group/item index.
- `label: React.ReactNode` — required.
- `value?: string` — text matched against the search query; defaults to `label` when it's a plain string (set this explicitly when `label` is an element).
- `icon?: React.ReactNode` — rendered before the label.
- `shortcut?: React.ReactNode` — right-aligned keyboard hint text (e.g. `"⌘K"`); purely decorative.
- `disabled?: boolean`
- `onSelect?: () => void` — called on select; ignored when `disabled` is `true`.

Behavior notes:

- Filtering is a case-insensitive substring match against each item's `value` (or its `label` when
  that's a plain string). A group is hidden entirely once the filter leaves it with zero matches.
- Keyboard: `ArrowUp`/`ArrowDown` move the active item (skipping disabled items, headings, and
  separators), `Enter` selects the active item.
- Not a popover/dialog itself — compose `Modal` (or your own trigger) to control when it's shown.

Example:

```tsx
<Command
  groups={[
    {
      heading: "Suggestions",
      items: [
        { label: "New file", shortcut: "⌘N", onSelect: () => createFile() },
        { label: "New folder", onSelect: () => createFolder() },
      ],
    },
    {
      heading: "Settings",
      items: [
        { label: "Profile", onSelect: () => goTo("/profile") },
        { label: "Billing", disabled: true },
      ],
    },
  ]}
/>
```
