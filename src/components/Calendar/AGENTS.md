# Calendar — Agent Usage Notes

Import:

```tsx
import { Calendar } from "@stamcat/craftsman/Calendar";
```

`Calendar` is a standalone, inline calendar grid — directly implements
[react-calendar](https://github.com/wojtekmaj/react-calendar), so every prop from that library works
here as-is (`value`, `onChange`, `selectRange`, `view`, `minDate`, `maxDate`, `tileDisabled`,
`tileContent`, `locale`, etc). It shares styling with `DatePicker`/`DateRangePicker`'s embedded
calendar popup, so visuals stay consistent whether the calendar is inline or in a popup.

Props:

- `className?: string` — merged with the base `calendar` class; react-calendar also always adds its
  own `react-calendar` class to the root element.
- All other props pass straight through to react-calendar's `Calendar`.

When to reach for this vs. `DatePicker`:

- Use `Calendar` for an always-visible date grid (e.g. an availability calendar, a dashboard widget,
  or your own custom popover trigger).
- Use `DatePicker`/`DateRangePicker` when you need a labeled text input with a calendar popup —
  they already wrap this same calendar for you.

Example:

```tsx
const [date, setDate] = useState<Date | null>(new Date());

<Calendar value={date} onChange={(value) => setDate(value as Date)} />
```

Range selection:

```tsx
const [range, setRange] = useState<[Date, Date] | null>(null);

<Calendar selectRange value={range} onChange={(value) => setRange(value as [Date, Date])} />
```
