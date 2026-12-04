# Breadcrumb — Agent Usage Notes

Import:

```tsx
import { Breadcrumb } from "@stamcat/craftsman/Breadcrumb";
```

Props:

- Inherits all native `<nav>` props.
- `items: BreadcrumbItemType[]` — ordered trail, root-first. The **last** item is always rendered as the current page (`aria-current="page"`, plain text, never a link) regardless of whether it has an `href`.
- `separator?: React.ReactNode` — rendered between items. default = `"/"`
- `maxItems?: number` — once `items.length` exceeds this, collapses the middle items behind a non-interactive `…` and always keeps the first item plus the trailing `maxItems - 1` items visible.

`BreadcrumbItemType`:

- `id?: string` — stable key; auto-generated from index if omitted.
- `label: React.ReactNode`
- `href?: string` — renders the item as an `<a>`. Omit along with `onClick` for plain, non-interactive text (e.g. a disabled/unroutable ancestor).
- `onClick?: (e) => void` — for client-side routers that intercept navigation; combine with `href` for a real URL plus `preventDefault()` in the handler, or use alone for a button-like link.
- `icon?: React.ReactNode` — rendered before the label.

Behavior notes:

- This is a single data-driven component (`items` array), not a compound-component API — pass the whole trail at once rather than composing `Breadcrumb.Item`/`Breadcrumb.Separator` children.
- The current-page item is never clickable even if you pass `href`/`onClick` on it — this matches the WAI-ARIA breadcrumb pattern (the current location isn't a link).
- Returns nothing (`<></>`) if `items` is empty.

Example:

```tsx
<Breadcrumb
    items={[
        { label: "Home", href: "/" },
        { label: "Settings", href: "/settings" },
        { label: "Profile" },
    ]}
/>

<Breadcrumb
    separator={<FaChevronRight />}
    maxItems={3}
    items={[
        { label: "Home", href: "/" },
        { label: "Category", href: "/category" },
        { label: "Subcategory", href: "/category/sub" },
        { label: "Product", href: "/category/sub/product" },
        { label: "Current Variant" },
    ]}
/>
```
