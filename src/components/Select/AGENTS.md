# Select — Agent Usage Notes

Import:

```tsx
import { Select } from "@stamcat/craftsman/Select";
```

Use `Select` to pick one value for a form field or filter from a short, fixed list of options. If the
options list is long enough that typing to filter helps, use `Combobox` instead. If what you actually
need is a menu of actions (Rename, Delete, Sign out...) rather than a value, use `Dropdown`
(click-triggered) or `ContextMenu` (right-click-triggered) instead — don't repurpose `Select` for that.

Props:

- Inherits all native `<select>` props.
- `label?: string | ReactNode`
- `labelPosition?: "top" | "left" | "bottom" | "right" | "inside" | "hidden"` (default: `"top"`)
- `error?: string | boolean | ReactNode`
- `required?: boolean`
- `style?: React.CSSProperties` — targets the wrapper element.
- `inputStyle?: React.CSSProperties` — targets the `<select>` field directly.
- `width?: string` — sets the field's width, accepts any CSS length e.g. `"50%"` or `"320px"`. Sets it via the `--input-width` CSS variable; omit for the default intrinsic/auto width.
- `options?: Array<{ label: string; value: string }>`

Behavior notes:

- Built on the native `<select>` element via `InputWrapper`.
- Pass options as a plain array — do not render `<option>` children manually.
- `id` is auto-generated via `useId` if not provided.

Example:

```tsx
<Select
  label="Favorite Fruit"
  required
  options={[
    { value: "", label: "Select one..." },
    { value: "apple", label: "Apple" },
    { value: "banana", label: "Banana" },
  ]}
/>
```
