# InputOTP — Agent Usage Notes

Import:

```tsx
import { InputOTP } from "@stamcat/craftsman/InputOTP";
```

`InputOTP` is a one-time-passcode field: a fixed number of single-character boxes that together
represent one code. Use it only for OTP/verification codes (email/SMS confirmation codes,
authenticator app codes). For any other "pick one value" field, use `Input` (free text), `Select`
(short fixed option lists), or `Combobox` (long, filterable option lists) instead.

Props:

- `length?: number` (default: `6`) — number of character boxes.
- `value?: string` / `defaultValue?: string` — the full code as a single string. Provide `value` for
  controlled usage, `defaultValue` for uncontrolled; omit both for an empty uncontrolled field.
- `onChange?: (value: string) => void` — fires on every box edit with the full code so far.
- `onComplete?: (value: string) => void` — fires once, the instant the code reaches `length` characters.
- `mask?: boolean` (default: `false`) — renders each box's character hidden, like a password field.
- `pattern?: RegExp` (default: `/^\d$/`) — a box only accepts a typed/pasted character that
  matches this regex; e.g. pass `/^[a-zA-Z0-9]$/` to allow alphanumeric codes.
- `disabled?: boolean`
- `autoFocus?: boolean` (default: `false`) — focuses the first box on mount.
- `id?: string`, `name?: string` — applied to the first box only (the group is one logical field).
- `label?`, `labelPosition?`, `error?`, `required?`, `style?`, `labelStyle?`, `labelClassName?`,
  `onLabelClick?` — same as `Input`/`Select` (via the shared `InputWrapper`).

Behavior notes:

- Typing a character in a box auto-advances focus to the next box; `Backspace` on an empty box
  clears and moves focus to the previous box; `ArrowLeft`/`ArrowRight` move focus between boxes.
- Pasting text distributes its matching characters across boxes starting at the box that was
  focused when the paste happened.
- Expects sequential entry — if you click into a later box and fill it while earlier boxes are
  still empty, the emitted value compacts to just the filled characters (gaps aren't preserved).
  This matches how users actually fill an OTP field in practice.
- Each box has a native `maxLength={1}` and `inputMode="numeric"`; the first box carries
  `autoComplete="one-time-code"` so browsers/password managers can autofill SMS codes.

Example:

```tsx
const [code, setCode] = useState("");

<InputOTP
  label="Verification code"
  length={6}
  value={code}
  onChange={setCode}
  onComplete={(value) => verifyCode(value)}
/>
```
