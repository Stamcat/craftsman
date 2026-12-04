# Progress — Agent Usage Notes

Import:

```tsx
import { Progress } from "@stamcat/craftsman/Progress";
```

Props:

- Inherits all native `<div>` props (except `role`, which is fixed to `"progressbar"`).
- `value?: number` — current value. Omit it to render an **indeterminate** bar (unknown duration/unknown total).
- `min?: number` (default: `0`)
- `max?: number` (default: `100`)
- `showValueLabel?: boolean` — shows the rounded percentage as visible text next to the bar. Only applies when `value` is provided (default: `false`).
- `color?: string` — overrides the fill color (any valid CSS color value, including `var(--token)`). Sets `--progress-color` inline.
- `aria-label?: string` — accessible name. Defaults to `"Loading"` when indeterminate; when determinate, provide one yourself (e.g. `"Uploading file"`) or associate a visible label via `aria-labelledby`.
- `style?: React.CSSProperties` (native inherited style, merged after the computed CSS variables)

Example:

```tsx
// Determinate
<Progress value={62} aria-label="Uploading file" showValueLabel />

// Indeterminate
<Progress aria-label="Loading" />

// Custom color and range
<Progress value={3} min={0} max={5} color="var(--green500)" showValueLabel />
```

Behavior notes:

- `value` is clamped to `[min, max]` before computing the fill percentage.
- When `value` is omitted, `aria-valuenow` is also omitted (correct per the WAI-ARIA `progressbar` spec for an indeterminate bar) and the fill animates continuously.
- The indeterminate animation respects `prefers-reduced-motion: reduce` — it freezes instead of animating for motion-sensitive users.

## Accessibility

- Renders `role="progressbar"` with `aria-valuemin`/`aria-valuemax`, and `aria-valuenow` for determinate bars only.
- Always pass an `aria-label` (or `aria-labelledby` pointing at a visible label) describing what is loading — `"Loading"` is only a last-resort default for indeterminate bars with no other context.
- `showValueLabel`'s visible percentage text is `aria-hidden="true"` (it's a redundant restatement of `aria-valuenow`, not an independent description) — don't rely on it as the sole accessible name.

## Extensibility

CSS custom properties, defaulted in `Progress.scss`:

- `--progress-color` (default `color("blue500")`) — also settable per-instance via the `color` prop.
- `--progress-track-color` (default `color("gray250")`)
- `--progress-height` (default `width("gutter", 0.5)`)
