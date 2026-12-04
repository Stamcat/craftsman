# Resizable — Agent Usage Notes

Import:

```tsx
import { Resizable } from "@stamcat/craftsman/Resizable";
```

## When to use this (read before reaching for it)

A row (or column) of panels separated by draggable/keyboard-resizable handles, sized as percentages
of the group's main axis — e.g. a sidebar + main content split, or a multi-pane code editor layout.
Not a scroll/overflow primitive on its own; pair it with your own `overflow: auto` on a panel's
`content` if that panel's contents can exceed its size.

Props:

- `panels: ResizablePanelConfig[]` — required. At least 2 entries to have a handle between them.
- `orientation?: "horizontal" | "vertical"` — axis the panels are laid out (and resized) along.
  Defaults to `"horizontal"`.
- `onLayoutChange?: (sizes: number[]) => void` — called with the current panel sizes (percentages,
  summing to 100) whenever a drag/keyboard resize changes them.
- `className?`, `style?` — applied to the outer group wrapper.

`ResizablePanelConfig`:

- `id?: string` — stable key; falls back to index.
- `content: React.ReactNode` — the panel's content.
- `defaultSize?: number` — initial size as a percentage. Defaults to an even split across `panels`.
- `minSize?: number` — minimum size as a percentage. Defaults to `10`.
- `maxSize?: number` — maximum size as a percentage. Defaults to `90`.
- `className?`, `style?` — applied to this panel's own wrapper.

Behavior notes:

- Sizes redistribute only between the two panels immediately adjacent to the handle being
  dragged/focused — other panels are unaffected, and each panel's own `minSize`/`maxSize` clamps how
  far that handle can move.
- Each handle is `role="separator"` with `tabIndex`, `aria-orientation`, and `aria-valuenow`/`min`/`max`
  (the ARIA "resizable separator" pattern) — focus it and use the arrow keys perpendicular to neither
  axis (`ArrowLeft`/`ArrowRight` when horizontal, `ArrowUp`/`ArrowDown` when vertical) to resize in
  small steps, hold `Shift` for larger steps, or `Home`/`End` to snap a panel to its `minSize`/`maxSize`.
- Dragging works via pointer events (`onPointerDown` on the handle, `pointermove`/`pointerup` on
  `window` for the duration of the drag) — no external dependency required.

Example:

```tsx
<Resizable
    panels={[
        { content: <Sidebar />, defaultSize: 25, minSize: 15, maxSize: 40 },
        { content: <MainContent /> },
    ]}
/>
```
