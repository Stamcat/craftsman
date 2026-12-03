# Combobox — Agent Usage Notes

Import:

```tsx
import { Combobox } from "@stamcat/craftsman/Combobox";
```

`Combobox` is a searchable, single-select dropdown: typing filters the option list, and a value is
picked via keyboard (arrow keys + Enter) or mouse. Use it instead of `Select` when the option list
is long enough that filtering helps, or when you want type-ahead selection; use `Select` for a short,
fixed list of options with native `<select>` semantics. If what you actually need is a menu of actions
rather than a value, use `Dropdown` (click-triggered) or `ContextMenu` (right-click-triggered) instead.

Props:

- Inherits `LabeledInput` (`label`, `labelPosition`, `error`, `required`, `width`, etc — same as `Input`/`Select`).
- `options: { value: string; label: string; disabled?: boolean }[]` — required.
- `value?: string | null` — controlled selected value. Omit for uncontrolled.
- `onChange?: (value: string | null) => void` — fires on selection and on clear (`null`).
- `placeholder?: string` (default: `"Search..."`)
- `emptyMessage?: string` (default: `"No results found."`) — shown when the typed query matches no options.
- `disabled?: boolean`
- `id?: string` — auto-generated if omitted.

Behavior notes:

- The input always shows the selected option's label when not actively filtering; typing overrides
  it to filter the list (case-insensitive substring match on `label`), and the field snaps back to
  the selected label on blur/outside-click/Escape if the query doesn't resolve to a selection.
- A clear ("x") button appears once a value is selected (and the field isn't `disabled`), setting the
  value back to `null`.
- `disabled` options are skipped by keyboard navigation and ignored on click.

Example:

```tsx
const [value, setValue] = useState<string | null>(null);

<Combobox
  label="Framework"
  options={[
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
    { value: "svelte", label: "Svelte" },
  ]}
  value={value}
  onChange={setValue}
/>
```
