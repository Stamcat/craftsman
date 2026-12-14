# @stamcat/craftsman

A lightweight, themeable React component library and design-system toolkit. Craftsman ships accessible, ready-to-style form controls, overlays, and layout primitives — plus a small set of theming and styling utilities — so you can build a consistent UI without pulling in a heavyweight framework.

- **Themeable by design** — override look and feel with a single `ThemeProvider` and CSS custom properties, no CSS-in-JS runtime required.
- **Tree-shakeable component entry points** — import only what you use (`@stamcat/craftsman/Button`, `@stamcat/craftsman/Input`, etc.).
- **React Server Component friendly** — works with Next.js App Router and other RSC setups.

📖 Full component documentation and live examples: [stamcat.github.io/craftsman](https://stamcat.github.io/craftsman)

## Installation

```bash
npm install @stamcat/craftsman
```

### Next.js

Craftsman ships untranspiled (its `dist` output isn't down-leveled for every consumer's target, and components are published alongside raw `.scss` sources). Next.js only runs its build pipeline over your own app code by default, skipping `node_modules` — so add the package to `transpilePackages` in `next.config.ts`/`next.config.js`, or Next's bundler will fail to process it:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    transpilePackages: ["@stamcat/craftsman"],
};

export default nextConfig;
```

## Getting started

1. Import `@stamcat/craftsman/styles.css` once at the root of your app, before any component renders.
2. Wrap your app in `ThemeProvider`, optionally passing a theme object to customize CSS variables.
3. Import components from their individual entry points and use them like any other React component.

```tsx
import { ThemeProvider } from "@stamcat/craftsman/styles";
import { Button } from "@stamcat/craftsman/Button";
import { Input } from "@stamcat/craftsman/Input";
import "@stamcat/craftsman/styles.css";

const appTheme = {
	root: {
		"--w-gutter": "16px",
	},
};

export default function App() {
	return (
		<ThemeProvider theme={appTheme}>
			<Input label="Name" placeholder="Jane Doe" />
			<Button>Submit</Button>
		</ThemeProvider>
	);
}
```

### RSC-safe setup

Use this pattern in React Server Component architectures (for example Next.js App Router). Render `ThemeProvider` at the root with your theme object, and import `styles.css` once at the application root.

```tsx
import { ThemeProvider } from "@stamcat/craftsman/styles";
import "@stamcat/craftsman/styles.css";

const appTheme = {
	root: {
		"--w-gutter": "16px",
	},
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<body>
				<ThemeProvider theme={appTheme}>{children}</ThemeProvider>
			</body>
		</html>
	);
}
```

## Available components

Each component has its own package entry point, e.g. `@stamcat/craftsman/Button`.

| Component | Entry point |
| --- | --- |
| Button | `@stamcat/craftsman/Button` |
| Carousel | `@stamcat/craftsman/Carousel` |
| Checkbox | `@stamcat/craftsman/Checkbox` |
| DatePicker | `@stamcat/craftsman/DatePicker` |
| DateRangePicker | `@stamcat/craftsman/DateRangePicker` |
| DateTimePicker | `@stamcat/craftsman/DateTimePicker` |
| Input | `@stamcat/craftsman/Input` |
| InputNumber | `@stamcat/craftsman/InputNumber` |
| InputPassword | `@stamcat/craftsman/InputPassword` |
| InputPhone | `@stamcat/craftsman/InputPhone` |
| Loader | `@stamcat/craftsman/Loader` |
| Modal | `@stamcat/craftsman/Modal` |
| Notice | `@stamcat/craftsman/Notice` |
| Pagination | `@stamcat/craftsman/Pagination` |
| Progress | `@stamcat/craftsman/Progress` |
| RadioButton | `@stamcat/craftsman/RadioButton` |
| Select | `@stamcat/craftsman/Select` |
| SortableList | `@stamcat/craftsman/SortableList` |
| Text | `@stamcat/craftsman/Text` |
| Textarea | `@stamcat/craftsman/Textarea` |
| TimePicker | `@stamcat/craftsman/TimePicker` |
| Toggle | `@stamcat/craftsman/Toggle` |
| Tooltip | `@stamcat/craftsman/Tooltip` |
| Popover | `@stamcat/craftsman/Popover` |

## Component styles

Import the package's one consolidated stylesheet once, at your app root, before any component renders:

```tsx
import "@stamcat/craftsman/styles.css";
```

This applies **regardless of whether your app uses a bundler** — the same explicit-import pattern used by Radix UI, MUI, and Mantine. `styles.css` bundles every component's compiled CSS plus the global reset/base/dark-mode styles (what used to be the separate `styles/globalStyles.scss` import) into one file, so a single import is all that's required. A bundler can no longer tree-shake unused component CSS out of your bundle the way it previously could when each component's compiled JS carried its own `import './Component.css'` side effect — importing `styles.css` pulls in all component styles at once. If per-component CSS tree-shaking matters for your bundle size, file an issue — it isn't supported today.

If you need to customize Sass variables (breakpoints, widths — see `@stamcat/craftsman/styles/config`) before compiling the global styles yourself, `@stamcat/craftsman/styles/globalStyles.scss` is still published as raw Sass for that workflow. It's an alternative to the global-styles portion of `styles.css`, not an additional required import — don't import both.

## Styling notes

- `ThemeProvider` injects theme CSS variables and component override rules.
- `styles.css` should be loaded once at app root.
- Base defaults are emitted in the `cf-base` layer and theme overrides in `cf-theme`.
- For equal specificity, `cf-theme` overrides `cf-base`.
- `theme.components.input` targets only non-radio and non-checkbox inputs.
- `theme.root` and `theme.components.*` support JS style objects and raw CSS/Sass strings.
- For Sass file workflows, import compiled CSS text via `*.scss?inline` and pass that string into the theme object.
- The dark palette (`--white`/`--black`/`--text`/`--gray*`) in `styles.css` applies automatically via `@media (prefers-color-scheme: dark)`, or manually by setting `data-theme="dark"` / `data-theme="light"` on `<html>` (or an ancestor) to override the OS preference. Brand/accent colors are untouched.
