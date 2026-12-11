# Agent Instructions — utilities/lazy

Code-splitting helpers, local to `@stamcat/craftsman` and published via the package's
`./utilities` subpath export.

## lazyComponent

`lazyComponent(importModule, exportName)` wraps `React.lazy()` so route modules can keep named
exports instead of being forced into a default export just to satisfy `lazy()`'s signature:

```ts
import { lazyComponent } from "@stamcat/craftsman/utilities";

const ProfilePage = lazyComponent(() => import("./ProfilePage"), "ProfilePage");
```

## LazyRoute

`LazyRoute` wraps a lazy component in `<Suspense>` so callers don't need to hand-roll a Suspense
boundary per route:

```tsx
import { LazyRoute } from "@stamcat/craftsman/utilities";

<LazyRoute component={ProfilePage} fallback={<Loader />} />;
```

`fallback` defaults to `null` (no visible fallback) when omitted.

## File responsibilities

- `utilities.ts` — `lazyComponent()`, the named-export → `lazy()` adapter.
- `components/LazyRoute.tsx` — the `<Suspense>` wrapper component.
