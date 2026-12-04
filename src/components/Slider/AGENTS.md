# Slider — Agent Usage Notes

Import:

```tsx
import { Slider } from "@stamcat/craftsman/Slider";
```

Props:

- `value?: number[]` / `defaultValue?: number[]` — one entry per thumb. A single-handle slider is a
  one-element array (`[50]`); a range slider is a two-element array (`[20, 80]`). Defaults to `[min]`
  when uncontrolled and `defaultValue` is omitted.
- `min?: number` (default: `0`), `max?: number` (default: `100`), `step?: number` (default: `1`).
- `disabled?: boolean`.
- `name?: string` — renders one hidden `<input type="hidden">` per thumb for native form submission.
  Multi-thumb sliders name each input `${name}[${index}]`.
- `minStepsBetweenThumbs?: number` (default: `0`) — minimum gap, in steps, enforced between adjacent
  thumbs on a multi-thumb slider (prevents thumbs from crossing or colliding).
- `onValueChange?: (value: number[]) => void` — fires continuously while dragging or on each key press.
- `onValueCommit?: (value: number[]) => void` — fires once on pointer-up or key-up, after a drag or key
  press settles; use this instead of `onValueChange` for expensive side effects (network calls, etc.).

Behavior notes:

- Controlled and uncontrolled patterns are both supported (`value` + `onValueChange`, or `defaultValue`).
- Not a native `<input type="range">` wrapper — a single native range element can only represent one
  thumb, so Slider renders `role="slider"` div(s) positioned by percentage and driven by pointer events
  (drag) and keyboard (`ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`/`PageUp`/`PageDown`/`Home`/`End`).
- Clicking anywhere on the track jumps the nearest thumb to that position (not just the thumb itself).
- Horizontal orientation only — there is no `orientation` prop.
- The filled `slider__range` segment runs from `min` to the single value (one thumb) or from the lowest
  to the highest value (multiple thumbs).

Example:

```tsx
const [range, setRange] = useState([20, 80]);

<Slider value={range} onValueChange={setRange} min={0} max={100} step={5} minStepsBetweenThumbs={1} />;
```
