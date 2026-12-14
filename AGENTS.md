# AI Agent Integration Guide for @stamcat/craftsman

This document explains how code-generation agents should use this library safely and correctly.

This file (and `skills/craftsman-*`) is for *consuming* `@stamcat/craftsman` from an external app. If
you are instead contributing to/authoring Craftsman's own source (`src/components/`, `src/styles/`),
use the library-internal rules under [.github/skills/](.github/skills/) instead: `component-architecture`,
`styling`, `code-comments`, and `linting-and-static-analysis`.

Full guidance has been split out for progressive loading:

- **Global guidelines** (exports, hard rules, code block rendering, style utilities, theme authoring, `isEmpty`, code gen patterns, fallback strategy): see the [craftsman-component-usage skill](skills/craftsman-component-usage/SKILL.md).
- **Testing hooks** (`data-testid` support for Playwright/unit tests, which DOM node receives it per component): see the [Testing Hooks section](skills/craftsman-component-usage/SKILL.md#testing-hooks-data-testid) of that same skill.
- **Component-specific guidelines** (props, behavior notes, examples): each component has its own `AGENTS.md` co-located with its source, for example [src/components/Button/AGENTS.md](src/components/Button/AGENTS.md).
- **Device/browser detection** (prefer `react-device-detect` over custom user-agent/viewport checks): see the [craftsman-device-detection skill](skills/craftsman-device-detection/SKILL.md).

## Quick Reference

Use these imports:

```tsx
import { Accordion } from "@stamcat/craftsman/Accordion";
import { Avatar } from "@stamcat/craftsman/Avatar";
import { Breadcrumb } from "@stamcat/craftsman/Breadcrumb";
import { Bubble } from "@stamcat/craftsman/Bubble";
import { Button } from "@stamcat/craftsman/Button";
import { Calendar } from "@stamcat/craftsman/Calendar";
import { Combobox } from "@stamcat/craftsman/Combobox";
import { ContextMenu } from "@stamcat/craftsman/ContextMenu";
import { Carousel } from "@stamcat/craftsman/Carousel";
import { Checkbox } from "@stamcat/craftsman/Checkbox";
import { Command } from "@stamcat/craftsman/Command";
import { Dropdown } from "@stamcat/craftsman/Dropdown";
import { DatePicker } from "@stamcat/craftsman/DatePicker";
import { DateRangePicker } from "@stamcat/craftsman/DateRangePicker";
import { Drawer } from "@stamcat/craftsman/Drawer";
import { Input } from "@stamcat/craftsman/Input";
import { InputWrapper } from "@stamcat/craftsman/InputWrapper";
import { InputOTP } from "@stamcat/craftsman/InputOTP";
import { InputNumber } from "@stamcat/craftsman/InputNumber";
import { InputPassword } from "@stamcat/craftsman/InputPassword";
import { InputPhone } from "@stamcat/craftsman/InputPhone";
import { Loader } from "@stamcat/craftsman/Loader";
import { Menubar } from "@stamcat/craftsman/Menubar";
import { NavigationMenu } from "@stamcat/craftsman/NavigationMenu";
import { Modal } from "@stamcat/craftsman/Modal";
import { Pagination } from "@stamcat/craftsman/Pagination";
import { RadioButton } from "@stamcat/craftsman/RadioButton";
import { Resizable } from "@stamcat/craftsman/Resizable";
import { Select } from "@stamcat/craftsman/Select";
import { SelectWheel } from "@stamcat/craftsman/SelectWheel";
import { Text } from "@stamcat/craftsman/Text";
import { Textarea } from "@stamcat/craftsman/Textarea";
import { TimePicker } from "@stamcat/craftsman/TimePicker";
import { DateTimePicker } from "@stamcat/craftsman/DateTimePicker";
import { Toggle } from "@stamcat/craftsman/Toggle";
import { Tooltip } from "@stamcat/craftsman/Tooltip";
import { Popover } from "@stamcat/craftsman/Popover";
import { Notice } from "@stamcat/craftsman/Notice";
import { SortableList } from "@stamcat/craftsman/SortableList";
import { Skeleton } from "@stamcat/craftsman/Skeleton";
import { Badge } from "@stamcat/craftsman/Badge";
import { Tabs } from "@stamcat/craftsman/Tabs";
import { Sidebar } from "@stamcat/craftsman/Sidebar";
import { Slider } from "@stamcat/craftsman/Slider";
import { Progress } from "@stamcat/craftsman/Progress";
```

The root `@stamcat/craftsman` export is a barrel re-exporting every component. It is a valid, optional convenience, but importing from it pulls the whole component set into a consuming app's module graph and can hurt tree shaking, increasing bundle size. Prefer the individual `@stamcat/craftsman/{Component}` subpaths shown above for both AI-generated and hand-written code.

## Component CSS

Every consuming app must explicitly import the package's one consolidated stylesheet once at its root, before any component renders — regardless of bundler use:

```tsx
import "@stamcat/craftsman/styles.css";
```

`styles.css` bundles every component's compiled CSS plus the global reset/base/dark-mode styles (what used to require a separate `styles/globalStyles.scss` import) into a single file — one import covers both. `ThemeProvider` does **not** inject this CSS automatically; it only injects per-theme CSS variable overrides (the `cf-theme` layer). This is the same manual-import pattern used by Radix UI, MUI, and Mantine. Because it's one file covering every component, it is not tree-shakeable per component: importing it pulls in all component styles even if the app only uses a few.

`@stamcat/craftsman/styles/globalStyles.scss` (raw Sass) is still published separately, but only as an alternative for consumers who need to override Sass variables (see `@stamcat/craftsman/styles/config`) and recompile themselves — don't import both it and `styles.css`.

## Next.js consumers

Next.js skips its build pipeline for `node_modules` by default, but Craftsman ships untranspiled (raw `.scss` sources, no per-target down-leveling). Any Next.js app consuming this package must add it to `transpilePackages` in `next.config.ts`/`next.config.js`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    transpilePackages: ["@stamcat/craftsman"],
};

export default nextConfig;
```

## Tailwind consumers

Craftsman's global reset/base styles are wrapped in the `cf-base` CSS cascade layer, individual component stylesheets are wrapped in `cf-component`, and `ThemeProvider` overrides are wrapped in `cf-theme` — all three are native CSS `@layer`s (declared in that order: `cf-base, cf-component, cf-theme`), so they compose with Tailwind's own `theme, base, components, utilities` layers instead of conflicting with them. To scaffold an app that uses both:

1. Declare one merged `@layer` order statement before importing either library's CSS (for example in `globals.css`, before `@import "tailwindcss"`):

```css
@layer theme, base, cf-base, cf-component, components, cf-theme, utilities;
@import "tailwindcss";
```

2. Render `ThemeProvider` with `hoist={false}` so its `<style>` element renders in normal document order and respects the merged order from step 1, instead of being hoisted ahead of it:

```tsx
<ThemeProvider theme={appTheme} hoist={false} />
```

3. Next.js App Router apps using Tailwind still need the `transpilePackages: ["@stamcat/craftsman"]` entry from the Next.js consumers section above.

See the `craftsman-style-utilities` skill's "Cascade Layers and `ThemeProvider`'s `layered`/`hoist` Options" section for the full mechanics, and [docs/tailwind-comparison.md](docs/tailwind-comparison.md) for which Craftsman authoring capabilities (spacing/color scales, dark mode, logical properties, state variants) already cover common Tailwind utility patterns before reaching for a raw Tailwind class on a Craftsman component.

## Hard Rules for Agents

1. Never deep-import from package internals (for example `@stamcat/craftsman/src/...`). This applies to Sass too — `@use "@stamcat/craftsman/src/styles/utilities/functions"` will fail to resolve; use the published subpath `@stamcat/craftsman/styles/utilities/functions` instead.
2. Only use documented component entry points.
3. Do not import storybook files from consuming applications. Style utilities are fine to import, but only via their published subpaths (`@stamcat/craftsman/styles/utilities/functions`, `/mixins`, `/placeholders`) — never via a `/src/...` path.
4. Prefer standard React props first; use custom props only when required.
5. Prefer individual component imports (`@stamcat/craftsman/Button`) over the root barrel import (`@stamcat/craftsman`) to improve tree shaking and keep consuming app bundles small.
6. Lint rules are not optional. Read and respect them when writing or editing code in this repository — see "Linting" below.

## Linting

Full linting/static-analysis guidance (the real `eslint.config.js` gate vs. SonarLint editor-only
diagnostics, readonly-props and `role="dialog"` conventions, and exactly where `NOSONAR`/
`eslint-disable-next-line` comments must be placed to work) now lives in the
[linting-and-static-analysis skill](.github/skills/linting-and-static-analysis/SKILL.md) — read it
before writing or editing any `.ts`/`.tsx` file in this repository, and run `npm run lint`,
`npm run type-check`, and `get_errors` on the changed file before considering a change done.


