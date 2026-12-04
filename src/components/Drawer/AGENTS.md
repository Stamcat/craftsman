# Drawer — Agent Usage Notes

Import:

```tsx
import { Drawer } from "@stamcat/craftsman/Drawer";
```

Like `Modal`, `Drawer` is a single component, fully controlled by the parent, with no compound subcomponents and no React Context.

Not for a persistent app-shell nav rail that collapses to icons rather than disappearing — use `Sidebar` for that; see `Sidebar/AGENTS.md`'s comparison table.

Props:

- Inherits all native `<div>` props (except `title`, which is overridden below).
- `visible?: boolean` (when falsy, component renders nothing)
- `onDismiss?: () => void`
- `swipeDirection?: "up" | "right" | "down" | "left"` (default: `"down"`)
- `modal?: boolean | "trap-focus"` (default: `true`). `false` allows page interaction; `"trap-focus"` traps focus without locking scroll or blocking pointer interaction with the rest of the page.
- `disablePointerDismissal?: boolean` prevents outside-press, Escape, and swipe dismissal.
- `showSwipeHandle?: boolean` renders a drag handle.
- `hideCloseButton?: boolean` hides the built-in close (X) button.
- `snapPoints?: DrawerSnapPoint[]`, `snapPoint?: DrawerSnapPoint` size a vertical drawer. Numbers `<= 1` are fractions of the viewport height, numbers `> 1` are pixels, strings support `px`/`rem`.
- `title?: string | React.ReactNode` rendered as the heading and wired to `aria-labelledby`.
- `description?: string | React.ReactNode` rendered below the title and wired to `aria-describedby`.
- `footer?: React.ReactNode` rendered in an action row at the bottom.

Example:

```tsx
const [open, setOpen] = useState(false);

<>
  <Button variant="primary" onClick={() => setOpen(true)}>Open settings</Button>
  <Drawer
    visible={open}
    onDismiss={() => setOpen(false)}
    swipeDirection="right"
    title="Settings"
    description="Manage your preferences."
    footer={<Button onClick={() => setOpen(false)}>Close</Button>}
  >
    <p>Drawer content</p>
  </Drawer>
</>
```

