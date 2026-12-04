# Avatar — Agent Usage Notes

Import:

```tsx
import { Avatar, AvatarGroup } from "@stamcat/craftsman/Avatar";
```

## Avatar

Props:

- Inherits all native `<span>` props.
- `src?: string` — image URL. Omit, or let it fail to load, to show `fallback` instead.
- `alt?: string` — accessible label. When set, the root `<span>` gets `aria-label={alt}`; the inner `<img>`/fallback are `aria-hidden` to avoid double-announcing.
- `fallback?: React.ReactNode` — rendered when `src` is missing or the image fails to load (typically initials or an icon).
- `size?: number` — scale multiplier (0.1-10), clamped; affects overall dimensions and font size. default = `1` (same convention as `Button`'s `--btn-size` and `Checkbox`'s `--checkbox-size`)
- `shape?: "circle" | "square"` (default: `"circle"`)
- `status?: "online" | "away" | "busy" | "offline"` — renders a colored presence dot in the bottom-right corner.
- `badge?: React.ReactNode` — replaces the default status dot with custom content (e.g. an icon). Takes priority over `status` if both are set.

Behavior notes:

- Image load failures are tracked internally (`onError`) and automatically swap to `fallback` — you never need to pre-check whether an image URL is reachable.
- `fallback` renders as plain content (no automatic initials generation); pass pre-computed initials (e.g. `getInitials(name)`) or an icon yourself.
- Always pass `alt` for a real person/entity, even when also passing `fallback` — screen readers read the avatar's `aria-label`, not its visual fallback content.

Example:

```tsx
<Avatar src={user.avatarUrl} alt={user.name} fallback={getInitials(user.name)} />
<Avatar alt="Jane Doe" fallback="JD" size={1.4} status="online" />
<Avatar alt="Server bot" fallback={<FaRobot />} shape="square" size={0.75} />
```

## AvatarGroup

Props:

- Inherits all native `<div>` props.
- `children: React.ReactNode` — `Avatar` elements to stack with an overlapping layout.
- `max?: number` — avatars beyond this count are collapsed into a trailing `+N` indicator instead of being rendered (keeps very long member lists compact).
- `size?: number` — scale multiplier (0.1-10), clamped; applied to every child `Avatar` that doesn't set its own `size`. default = `1`

Behavior notes:

- Each `Avatar` gets a white ring (`box-shadow`) and overlaps the previous one so the stack reads as a single unit; this styling lives in `Avatar.scss`'s `.avatar-group` block, not inline styles.
- The `+N` overflow indicator is a plain `.avatar` with no image/fallback logic — it's just a count, not an interactive element.

Example:

```tsx
<AvatarGroup max={3} size={0.8}>
  {members.map((member) => (
    <Avatar key={member.id} src={member.avatarUrl} alt={member.name} fallback={getInitials(member.name)} />
  ))}
</AvatarGroup>
```
