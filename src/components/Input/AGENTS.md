# Input — Agent Usage Notes

Import:

```tsx
import { Input } from "@stamcat/craftsman/Input";
```

Props:

- Inherits native `<input>` props.
- `label?: string | ReactNode`
- `labelPosition?: "top" | "left" | "bottom" | "right" | "inside" | "hidden"` (default: `"top"`)
- `error?: string | boolean | ReactNode`
- `required?: boolean`
- `style?: React.CSSProperties` — targets the wrapper element.
- `inputStyle?: React.CSSProperties` — targets the `<input>` field directly.
- `inputClassName?: string` — adds a className to the `<input>` field directly (alongside the base `"input"` class).
- `labelStyle?: React.CSSProperties` — targets the wrapping `<label>` element.
- `labelClassName?: string` — adds a className to the wrapping `<label>` element.
- `width?: string` — sets the field's width, accepts any CSS length e.g. `"50%"` or `"320px"`. Sets it via the `--input-width` CSS variable; omit for the default intrinsic/auto width.
- `type?: TextInputType` (checkbox/radio excluded)

Behavior notes:

- `id` is preserved; if omitted, a stable React `useId` value is used.
- Floating-label behavior is supported when `labelPosition="inside"`.
- `labelPosition="hidden"` keeps the label text in the DOM and the accessibility tree (visually-hidden/clip technique) so the field still has an accessible name — it does not remove the label via `aria-hidden`/`display: none`. Use it when a visual label would be redundant (e.g. an icon-only adornment communicates purpose) but an accessible name is still required.
- When `labelPosition="inside"`, `placeholder` is still rendered to the DOM (kept for screen readers) but visually hidden via CSS (`opacity: 0`) until the field is focused, since the floating label occupies that space at rest.
- `endAdornment` exists as an internal extension point used by `InputPassword`; consumer apps should prefer `InputPassword` rather than wiring password toggles on `Input`.
- `preAdornment` is an internal extension point used by `InputNumber` for its decrement button; consumer apps should prefer `InputNumber` rather than wiring stepper buttons on `Input` directly.

Example:

```tsx
<Input type="email" placeholder="you@company.com" required />
```

```tsx
<Input label="Name" width="50%" labelStyle={{ width: "100%" }} />
```

## InputWrapper

`InputWrapper` is the shared primitive `Input` (and `Combobox`, `DatePicker`, `DateRangePicker`, `DateTimePicker`, `InputOTP`, `InputPhone`, `Select`, `SelectWheel`, `Textarea`, `TimePicker`) are built on — it owns the label, error, required-asterisk, description/helper-text, and `data-invalid` state-attribute behavior. It is exported directly (this is Craftsman's equivalent of shadcn's `Field` component) for building fully custom controls that need that same label/description/error layout but aren't one of the pre-built field components.

Import:

```tsx
import { InputWrapper } from "@stamcat/craftsman/InputWrapper";
```

Props: everything `Input` has above, minus `type`, plus:

- `description?: ReactNode` — helper text rendered below the control, alongside (not instead of) `error`. For non-error guidance, e.g. "Must be at least 8 characters." Only available on `InputWrapper` directly — not on `Input`/`Select`/etc., to avoid leaking an unhandled prop onto their underlying native element.
- `children` — the control to wrap (a native `<input>`/`<textarea>`/`<select>`, or a custom composite control).

Behavior notes:

- Renders `data-invalid="true"` on the wrapper element whenever `error` is a non-empty string/ReactNode or `true`, mirroring shadcn `Field`'s `data-invalid` for CSS state hooks.
- Prefer one of the pre-built field components (`Input`, `Select`, `Textarea`, etc.) whenever one fits; reach for `InputWrapper` directly only when building a new composite control that doesn't have (or doesn't want) a dedicated wrapper component.

Example:

```tsx
<InputWrapper label="Username" description="This will be visible to other users." error={errors.username}>
    <input name="username" />
</InputWrapper>
```

