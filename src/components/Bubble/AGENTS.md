# Bubble — Agent Usage Notes

Import:

```tsx
import { Bubble, BubbleGroup } from "@stamcat/craftsman/Bubble";
```

`Bubble` displays a single framed conversational message surface — chat text, a short structured
reply, or a quoted message — with optional reactions anchored to its edge. It's intentionally
scoped to the bubble surface, mirroring shadcn's `Bubble`: place avatars, sender names, timestamps,
and message-level actions in your own surrounding markup, not inside `Bubble`.

## Bubble

Props:

- Inherits all native `<div>` props (or `<button>`/`<a>` props when interactive — see `as` below).
- `children: React.ReactNode` — the message content.
- `variant?: "default" | "secondary" | "muted" | "tinted" | "outline" | "ghost" | "destructive"` (default: `"default"`) — `"default"` is a strong primary bubble (usually the current user); `"ghost"` is unframed/full-width, for assistant text or rich content that shouldn't look boxed.
- `align?: "start" | "end"` (default: `"start"`) — which side of the row the bubble sits on. For chat layouts, drive this from your own message's `role`/sender, not a hardcoded value.
- `as?: "div" | "button" | "a"` (default: `"div"`) — renders the bubble surface as a real interactive element for clickable suggestions/replies. Always set this (not a bare `onClick` on a `div`) so the bubble is focusable and keyboard-operable.
- `href?: string` — used when `as="a"`.
- `onClick?: (e) => void` — used when `as="button"` or `as="a"`.
- `reactions?: React.ReactNode` — a row of emoji/icon buttons anchored to the bubble's edge.
- `reactionsSide?: "top" | "bottom"` (default: `"bottom"`)
- `reactionsAlign?: "start" | "end"` (default: `"end"`)

Behavior notes:

- A bubble sizes to its content, up to 80% of the row width. `ghost` removes that max-width so assistant text/markdown can span the full row.
- Reactions overlap the bubble's edge (absolutely positioned) — leave extra vertical gap between rows of bubbles that use `reactions` so they don't collide with the next bubble.
- When reactions are purely decorative (a static count), wrap them as a single labeled group so screen readers announce it once:
  ```tsx
  <Bubble reactions={<span role="img" aria-label="Reactions: thumbs up, fire, and 8 more">👍🔥+8</span>}>
  ```
  When reactions are interactive, render real icon-labeled `<button>`s instead.

Example:

```tsx
<Bubble align="start" variant="secondary">Hey! Want to see chat bubbles?</Bubble>
<Bubble align="end" variant="default">Sure, hit me with your best demo.</Bubble>
<Bubble variant="muted" align="end" as="button" onClick={onReply}>I forgot my password</Bubble>
<Bubble variant="ghost">Assistant text that can take the full width of the row.</Bubble>
```

## BubbleGroup

Props:

- Inherits all native `<div>` props.
- `children: React.ReactNode` — consecutive `Bubble` elements from the same sender.

Behavior notes:

- `BubbleGroup` only tightens the vertical gap between consecutive bubbles — set `align` on each `Bubble` itself, not on the group.

Example:

```tsx
<BubbleGroup>
  <Bubble align="end" variant="default">It worked yesterday.</Bubble>
  <Bubble align="end" variant="default">You broke it!</Bubble>
</BubbleGroup>
```
