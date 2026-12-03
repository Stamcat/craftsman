# ContextMenu — Agent Usage Notes

Import:

```tsx
import { ContextMenu } from "@stamcat/craftsman/ContextMenu";
```

Props:

- `children: React.ReactNode` — the content that triggers the menu on right-click (or an equivalent context-menu gesture). `ContextMenu` renders as `display: contents`, so it does not add a wrapping box to your layout.
- `items: ContextMenuItem[]` — ordered list of entries rendered top-to-bottom.
- `className?`, `style?` — applied to the wrapping element around `children`.

`ContextMenuItem`:

- `id?: string` — stable key; falls back to array index.
- `label?: React.ReactNode` — ignored when `separator` is `true`.
- `icon?: React.ReactNode` — rendered before the label.
- `onClick?: () => void` — called on select; ignored when `separator` is `true` or `disabled` is `true`.
- `disabled?: boolean`
- `danger?: boolean` — styles the item (e.g. "Delete") in the error color.
- `separator?: boolean` — renders a divider instead of a selectable item; all other fields on that entry are ignored.

Behavior notes:

- Right-clicking inside `children` opens the menu anchored to the cursor position (not to `children`'s bounding box) and suppresses the native browser context menu.
- Keyboard: `ArrowUp`/`ArrowDown` move the active item (skipping separators/disabled items), `Enter` selects the active item, `Escape` or a click/pointerdown outside the menu closes it.
- Not for a menu anchored to a fixed trigger element (e.g. a "⋮" button) — compose `Popover` for that instead; `ContextMenu` is specifically cursor-anchored.

Example:

```tsx
<ContextMenu
    items={[
        { label: "Rename", onClick: () => rename() },
        { label: "Duplicate", onClick: () => duplicate() },
        { separator: true },
        { label: "Delete", danger: true, onClick: () => remove() },
        { label: "Archive", disabled: true },
    ]}
>
    <div className="file-card">report.pdf</div>
</ContextMenu>
```
