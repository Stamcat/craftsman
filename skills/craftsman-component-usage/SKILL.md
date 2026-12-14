---
name: craftsman-component-usage
description: 'Global AI agent guidelines for using the @stamcat/craftsman component library — package exports, hard import rules, code block rendering, Toast usage, and code generation patterns. Use when generating or reviewing code that imports from @stamcat/craftsman or needing per-component prop contracts (Button, Input, Modal, DatePicker, TimePicker, Carousel, Pagination, etc). See the craftsman-style-utilities, craftsman-utility-functions, and craftsman-device-detection skills for styling, utility function, and device detection guidance.'
---

# Craftsman Component Library Usage

Global rules for AI agents generating code against `@stamcat/craftsman`. For a specific component's props, behavior notes, and examples, open that component's `AGENTS.md` co-located with its source — see the index below. For styling utilities and theme authoring, see the [craftsman-style-utilities skill](../craftsman-style-utilities/SKILL.md). For the `isEmpty` utility and style utility parity notes, see the [craftsman-utility-functions skill](../craftsman-utility-functions/SKILL.md). For device/browser/OS detection, see the [craftsman-device-detection skill](../craftsman-device-detection/SKILL.md).

## What This Package Currently Exports

The package is built with component-level entry points only.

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
import { Text } from "@stamcat/craftsman/Text";
import { Textarea } from "@stamcat/craftsman/Textarea";
import { TimePicker } from "@stamcat/craftsman/TimePicker";
import { DateTimePicker } from "@stamcat/craftsman/DateTimePicker";
import { Toggle } from "@stamcat/craftsman/Toggle";
import { Tooltip } from "@stamcat/craftsman/Tooltip";
import { Popover } from "@stamcat/craftsman/Popover";
import { Notice } from "@stamcat/craftsman/Notice";
import { SortableList } from "@stamcat/craftsman/SortableList";
import { Badge } from "@stamcat/craftsman/Badge";
import { Tabs } from "@stamcat/craftsman/Tabs";
import { Sidebar } from "@stamcat/craftsman/Sidebar";
import { Slider } from "@stamcat/craftsman/Slider";
import { Progress } from "@stamcat/craftsman/Progress";
```

The root `@stamcat/craftsman` export is a barrel re-exporting every component. It is a valid, optional convenience, but importing from it pulls the whole component set into a consuming app's module graph and can hurt tree shaking, increasing bundle size. Prefer the individual `@stamcat/craftsman/{Component}` subpaths shown above for both AI-generated and hand-written code.

## Component CSS

Component stylesheets are not bundled into each component's compiled JS. Every consuming app must import the one consolidated stylesheet once at its root, regardless of bundler use — the same pattern Radix UI, MUI, and Mantine use:

```tsx
import "@stamcat/craftsman/styles.css";
```

`styles.css` bundles every component's compiled CSS plus the global reset/base/dark-mode styles into one file — this is the only CSS import most consumers need; don't also import `styles/globalStyles.scss` alongside it. It is not tree-shakeable per component — importing it pulls in all component styles even if the app only uses a few components. `ThemeProvider` does not inject this CSS automatically; it only injects per-theme CSS variable overrides (the `cf-theme` layer).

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

See the [craftsman-style-utilities skill](../craftsman-style-utilities/SKILL.md#cascade-layers-and-themeproviders-layeredhoist-options) for the full `layered`/`hoist` mechanics, and [docs/tailwind-comparison.md](../../docs/tailwind-comparison.md) for which Craftsman authoring capabilities (spacing/color scales, dark mode, logical properties, state variants) already cover common Tailwind utility patterns before reaching for a raw Tailwind class on a Craftsman component.

## Hard Rules for Agents

1. Never deep-import from package internals (for example `@stamcat/craftsman/src/...`). This applies to Sass too — `@use "@stamcat/craftsman/src/styles/utilities/functions"` will fail to resolve; use the published subpath `@stamcat/craftsman/styles/utilities/functions` instead.
2. Only use documented component entry points.
3. Do not import storybook files from consuming applications. Style utilities are fine to import, but only via their published subpaths (`@stamcat/craftsman/styles/utilities/functions`, `/mixins`, `/placeholders`) — never via a `/src/...` path.
4. Prefer standard React props first; use custom props only when required.
5. Prefer individual component imports (`@stamcat/craftsman/Button`) over the root barrel import (`@stamcat/craftsman`) to improve tree shaking and keep consuming app bundles small.

## Testing Hooks (`data-testid`)

Every component in this package accepts an optional `data-testid` prop for Playwright/unit-test selectors (`getByTestId`, `screen.getByTestId`, etc.). Prefer it over brittle selectors based on class names, text content, or DOM structure.

```tsx
import { Button } from "@stamcat/craftsman/Button";

<Button data-testid="submit-button">Submit</Button>;
```

```ts
// Playwright
await page.getByTestId("submit-button").click();
```

```tsx
// Testing Library
screen.getByTestId("submit-button");
```

Rules for where the id lands in the DOM:

- For most components, `data-testid` is applied to the single root element you'd expect to query (the button, the nav, the list, the dialog's content div, etc.).
- For components that wrap a real native form control with label/error chrome (`Input`, `Textarea`, `Select`, `Combobox`, `SelectWheel`, `InputNumber`, `InputPassword`), `data-testid` is applied to the actual interactive control (the `<input>`/`<select>`), not the outer `InputWrapper` chrome — query it the same way you'd query a plain `<input>`.
- `InputOTP` is the one exception among inputs: it renders multiple per-character boxes, so `data-testid` is applied to its single `InputWrapper` root instead of an individual box.
- `Popover` and `Tooltip` apply it to their outer always-rendered wrapper (not the floating/anchor sub-elements, which only exist while open).
- `Dropdown` applies it to its outer wrapper (not the inner trigger button).
- `DatePicker`, `DateRangePicker`, `DateTimePicker`, and `TimePicker` forward it to their underlying `react-date-picker`/`@wojtekmaj` library root div automatically — no Craftsman-specific behavior to know here.
- `SortableList` applies it to the root `<ul>`; query individual items by your own item data, not a per-item `data-testid` (none is generated per row).

If a component you're using doesn't yet expose `data-testid` in its prop type, that's a bug — file it rather than resorting to text/class selectors.

## Component Index

Each entry links to the `AGENTS.md` co-located with that component's source for props, behavior notes, and examples.

| Component | Docs |
|---|---|
| Accordion | [../../src/components/Accordion/AGENTS.md](../../src/components/Accordion/AGENTS.md) |
| Avatar | [../../src/components/Avatar/AGENTS.md](../../src/components/Avatar/AGENTS.md) |
| Breadcrumb | [../../src/components/Breadcrumb/AGENTS.md](../../src/components/Breadcrumb/AGENTS.md) |
| Bubble | [../../src/components/Bubble/AGENTS.md](../../src/components/Bubble/AGENTS.md) |
| Button | [../../src/components/Button/AGENTS.md](../../src/components/Button/AGENTS.md) |
| Calendar | [../../src/components/Calendar/AGENTS.md](../../src/components/Calendar/AGENTS.md) |
| Combobox | [../../src/components/Combobox/AGENTS.md](../../src/components/Combobox/AGENTS.md) |
| ContextMenu | [../../src/components/ContextMenu/AGENTS.md](../../src/components/ContextMenu/AGENTS.md) |
| Command | [../../src/components/Command/AGENTS.md](../../src/components/Command/AGENTS.md) |
| Dropdown | [../../src/components/Dropdown/AGENTS.md](../../src/components/Dropdown/AGENTS.md) |
| Input | [../../src/components/Input/AGENTS.md](../../src/components/Input/AGENTS.md) |
| InputWrapper | [../../src/components/Input/AGENTS.md](../../src/components/Input/AGENTS.md) |
| InputOTP | [../../src/components/InputOTP/AGENTS.md](../../src/components/InputOTP/AGENTS.md) |
| InputPassword | [../../src/components/InputPassword/AGENTS.md](../../src/components/InputPassword/AGENTS.md) |
| Checkbox | [../../src/components/Checkbox/AGENTS.md](../../src/components/Checkbox/AGENTS.md) |
| RadioButton | [../../src/components/RadioButton/AGENTS.md](../../src/components/RadioButton/AGENTS.md) |
| Resizable | [../../src/components/Resizable/AGENTS.md](../../src/components/Resizable/AGENTS.md) |
| Modal | [../../src/components/Modal/AGENTS.md](../../src/components/Modal/AGENTS.md) |
| Pagination | [../../src/components/Pagination/AGENTS.md](../../src/components/Pagination/AGENTS.md) |
| Carousel | [../../src/components/Carousel/AGENTS.md](../../src/components/Carousel/AGENTS.md) |
| Loader | [../../src/components/Loader/AGENTS.md](../../src/components/Loader/AGENTS.md) |
| Menubar | [../../src/components/Menubar/AGENTS.md](../../src/components/Menubar/AGENTS.md) |
| NavigationMenu | [../../src/components/NavigationMenu/AGENTS.md](../../src/components/NavigationMenu/AGENTS.md) |
| Textarea | [../../src/components/Textarea/AGENTS.md](../../src/components/Textarea/AGENTS.md) |
| Select | [../../src/components/Select/AGENTS.md](../../src/components/Select/AGENTS.md) |
| InputPhone | [../../src/components/InputPhone/AGENTS.md](../../src/components/InputPhone/AGENTS.md) |
| DatePicker | [../../src/components/DatePicker/AGENTS.md](../../src/components/DatePicker/AGENTS.md) |
| DateRangePicker | [../../src/components/DateRangePicker/AGENTS.md](../../src/components/DateRangePicker/AGENTS.md) |
| InputNumber | [../../src/components/InputNumber/AGENTS.md](../../src/components/InputNumber/AGENTS.md) |
| TimePicker | [../../src/components/TimePicker/AGENTS.md](../../src/components/TimePicker/AGENTS.md) |
| Text | [../../src/components/Text/AGENTS.md](../../src/components/Text/AGENTS.md) |
| DateTimePicker | [../../src/components/DateTimePicker/AGENTS.md](../../src/components/DateTimePicker/AGENTS.md) |
| Tooltip | [../../src/components/Tooltip/AGENTS.md](../../src/components/Tooltip/AGENTS.md) |
| Popover | [../../src/components/Popover/AGENTS.md](../../src/components/Popover/AGENTS.md) |
| Toggle | [../../src/components/Toggle/AGENTS.md](../../src/components/Toggle/AGENTS.md) |
| Notice | [../../src/components/Notice/AGENTS.md](../../src/components/Notice/AGENTS.md) |
| SortableList | [../../src/components/SortableList/AGENTS.md](../../src/components/SortableList/AGENTS.md) |
| Badge | [../../src/components/Badge/AGENTS.md](../../src/components/Badge/AGENTS.md) |
| Tabs | [../../src/components/Tabs/AGENTS.md](../../src/components/Tabs/AGENTS.md) |
| Sidebar | [../../src/components/Sidebar/AGENTS.md](../../src/components/Sidebar/AGENTS.md) |
| Slider | [../../src/components/Slider/AGENTS.md](../../src/components/Slider/AGENTS.md) |
| Progress | [../../src/components/Progress/AGENTS.md](../../src/components/Progress/AGENTS.md) |

## Code Block Rendering

Craftsman's global styles automatically style `<code>` and `<code><pre>` elements. **Never create custom inline styles or wrapper divs to simulate a code block.** Use the native elements directly:

```tsx
// Inline code — renders with pill/badge style
<code>someValue</code>

// Block code — renders with dark background, padding, and border-radius
<code><pre>{`your
multiline
code here`}</pre></code>
```

The two modes are driven by `_code.scss`:
- `<code>` alone → light gray background, inline display
- `<code>` containing `<pre>` → dark background (`--gray800`), block display, padded and rounded

Do not create `preStyle`, `codeBlockStyle`, or equivalent inline style objects for this purpose. The global styles handle it.

## Toast (react-toastify)

Craftsman re-exports `toast` and `ToastContainer` from `react-toastify`. No custom wrapper is needed, and there is no dedicated component folder for it.

Import:

```tsx
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
```

Usage:

- Render one `<ToastContainer>` near the root of your app.
- Call `toast(...)` anywhere in response to user actions.
- `ToastContainer` props: `position`, `autoClose`, `theme` (`"light" | "dark" | "colored"`), `closeOnClick`, `pauseOnHover`, `draggable`, `newestOnTop`.

Example:

```tsx
// Root layout
<ToastContainer position="bottom-right" autoClose={3000} theme="light" />

// Anywhere in the app
toast("Saved successfully!");
toast.error("Something went wrong.");
toast.success("Profile updated.");
toast.warning("Unsaved changes.");
toast.info("New version available.");
```

## Charts (react-chartjs-2)

Craftsman uses `react-chartjs-2` directly, without modification — there is no Craftsman `Chart` wrapper component. Consumers install `react-chartjs-2` and its `chart.js` peer dependency themselves and use the upstream API exactly as documented at https://react-chartjs-2.js.org/examples.

Do this, in order, every time a chart is requested — do not stop after only picking a chart type:

1. Confirm `chart.js` and `react-chartjs-2` are installed (`npm install chart.js react-chartjs-2` if missing — do not skip this because you "can't run commands"; ask the user to run it if you truly cannot).
2. Import the chart component (`Bar`, `Line`, `Pie`, `Doughnut`, `PolarArea`, `Radar`, `Scatter`, `Bubble`, or `Chart` for mixed types) from `react-chartjs-2`.
3. Import and `ChartJS.register(...)` only the `chart.js` pieces that chart type needs, once at module scope, before any render.
4. Build a `data` object (`labels` + `datasets`) and an `options` object, then render `<ChartComponent data={data} options={options} />`.

Full minimal working example (bar chart) — use this shape as the template for any chart type:

```tsx
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from "chart.js";
import { Bar } from "react-chartjs-2";

// Register only the controllers/elements/scales/plugins the chart type needs — chart.js is tree-shakeable.
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

function RevenueChart() {
    return (
        <Bar
            data={{
                labels: ["January", "February", "March"],
                datasets: [{ label: "Revenue", data: [12, 19, 8], backgroundColor: "#3A70C2" }],
            }}
            options={{ responsive: true }}
        />
    );
}
```

Usage notes:

- Every chart type used (`Bar`, `Line`, `Pie`, `Doughnut`, `PolarArea`, `Radar`, `Scatter`, `Bubble`, `Chart` for mixed types) must have its corresponding `chart.js` pieces registered once at module scope before render — a missing registration is the most common cause of a blank canvas, not a bug in the library.
- "Donut" is just the common spelling of "doughnut" — chart.js and react-chartjs-2 only export `Doughnut`, so treat a request for a "donut chart" as a request for the `Doughnut` chart type. Do not ask the user to clarify or stall on this — just use `Doughnut`.
- Dataset colors must be literal color values (hex/`rgba()`), not CSS variables (`var(--blue500)`) — chart.js draws to a `<canvas>` 2D context, which cannot resolve CSS custom properties. Use `colors` and `hexToRgba` from `@stamcat/craftsman/styles` (see the [craftsman-style-utilities skill](../craftsman-style-utilities/SKILL.md)) to stay on-palette instead of hard-coding hex strings inline.
- Storybook story files are **not published in the npm package** (excluded from the build to reduce package size) — do not look for them in `node_modules/@stamcat/craftsman`. If you are working inside the craftsman source repo itself, `src/stories/organisms/Charts.stories.tsx` has a full worked example of every chart type from the react-chartjs-2 examples page; copy the closest matching example and adapt the data. If you are in a consuming application, follow the steps and minimal example above directly instead.

## Tables (ag-grid-community)

Craftsman does not wrap `ag-grid-community`/`ag-grid-react` with a custom component. We use them directly, without modification, for advanced data visualization tables (large sortable/filterable datasets) — exactly as documented upstream at https://www.ag-grid.com/react-data-grid/.

Do this, in order, every time a table/grid is requested — do not stop after only picking column definitions:

1. Confirm `ag-grid-community` and `ag-grid-react` are installed (`npm install ag-grid-community ag-grid-react` if missing — do not skip this because you "can't run commands"; ask the user to run it if you truly cannot).
2. Call `ModuleRegistry.registerModules([AllCommunityModule])` once at module scope, before any grid renders. Without this call the grid renders blank/broken — this is expected AG Grid v33+ behavior, not a library bug.
3. Define `columnDefs` (one entry per column) and `rowData` (your array of row objects).
4. Render `<AgGridReact theme={themeQuartz} rowData={rowData} columnDefs={columnDefs} />` inside a container with an explicit height (AG Grid does not auto-size its container).
5. Only reach for Community-safe options (see below). If the request needs row grouping, pivoting, master/detail, server-side row model, or Excel export, tell the user those are AG Grid Enterprise features requiring a separate commercial license — do not silently omit the feature or stall without explanation.

Full minimal working example — use this shape as the template for any table:

```tsx
import { AllCommunityModule, ModuleRegistry, themeQuartz, type ColDef } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";

// Register only the Community module — do not register Enterprise modules without a license.
ModuleRegistry.registerModules([AllCommunityModule]);

type Product = { readonly name: string; readonly price: number };

const rowData: Product[] = [
    { name: "Trail Runner Jacket", price: 129 },
    { name: "Insulated Water Bottle", price: 32 },
];

const columnDefs: ColDef<Product>[] = [{ field: "name", filter: true }, { field: "price" }];

function ProductTable() {
    return (
        <div style={{ height: 360 }}>
            <AgGridReact<Product> theme={themeQuartz} rowData={rowData} columnDefs={columnDefs} pagination />
        </div>
    );
}
```

Import reference:

```tsx
import { AllCommunityModule, ModuleRegistry, themeQuartz } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";

// Register only the Community module — do not register Enterprise modules without a license.
ModuleRegistry.registerModules([AllCommunityModule]);
```

Usage:

- Only the **free Community feature set** is used/showcased in this repo: client-side sorting, filtering, pagination, row selection, cell rendering/formatting, quick filter, and CSV export.
- AG Grid also sells **Enterprise-only** features (row grouping, pivoting, master/detail, server-side row model, Excel export, and others). These require registering separate Enterprise modules and a commercial license key. Do not enable or suggest Enterprise modules unless the consumer confirms they hold an AG Grid Enterprise license — it is the consumer's responsibility to obtain and configure that license.
- Storybook story files are **not published in the npm package** (excluded from the build to reduce package size) — do not look for them in `node_modules/@stamcat/craftsman`. If you are working inside the craftsman source repo itself, `src/stories/organisms/Tables.stories.tsx` has worked Community-only examples. If you are in a consuming application, follow the steps and minimal example above directly instead.

## Code Generation Patterns to Prefer

1. Generate fully typed React usage examples.
2. Keep accessibility props in place (`aria-label`, `disabled`, semantic `type`).
3. Use `variant="primary"` for main actions and `variant="text"` for low-emphasis actions.
4. For loading states, pair `Loader` with accessible status text where needed.
5. **Functional component declaration order** — always organize the body in this sequence:
   1. Hook calls (`useSomething`)
   2. State (`useState`)
   3. Derived state / variables (values computed from state or props)
   4. Action handlers (`const handle*`, `const dispatch*`, `useEffect`)

## Known Limitations (Current Package State)

1. The README now covers installation, theming, and getting-started usage; treat this skill and the per-component `AGENTS.md` files as the source of truth for deeper agent usage.
2. Theme utilities exist in source but are not guaranteed public package exports.

## Safe Fallback Strategy for Agents

If uncertain about available exports:

1. Use only `Button`, `Checkbox`, `DatePicker`, `Input`, `InputPassword`, `InputPhone`, `Loader`, `Modal`, `RadioButton`, `Select`, `Text`, and `Textarea` from their component entry points.
2. Do not invent package APIs.
3. Prefer native HTML elements for anything not explicitly exported.
