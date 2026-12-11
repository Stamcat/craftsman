import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { lazyComponent, LazyRoute } from "../../utilities";

const loadGreeting = () =>
    new Promise<{ Greeting: React.ComponentType }>((resolve) => {
        setTimeout(() => resolve({ Greeting: () => <p>Hello from a lazily-loaded component!</p> }), 1000);
    });

// Created once at module scope — lazyComponent/lazy() must keep a stable identity across renders.
const GreetingLazy = lazyComponent(loadGreeting, "Greeting");

const meta: Meta = {
    title: "Utilities/Lazy",
    tags: ["autodocs"],
    parameters: {
        layout: "padded",
        docs: {
            description: {
                component: `Code-splitting helpers exported from \`@stamcat/craftsman/utilities\`.

\`lazyComponent(importModule, exportName)\` wraps \`React.lazy()\` so route modules can keep named exports instead of being forced into a default export:

\`\`\`tsx
import { lazyComponent, LazyRoute } from "@stamcat/craftsman/utilities";

const ProfilePage = lazyComponent(() => import("./ProfilePage"), "ProfilePage");

<LazyRoute component={ProfilePage} fallback={<Loader />} />
\`\`\`

\`LazyRoute\` wraps a lazy component in \`<Suspense>\`, so callers don't need to hand-roll a Suspense boundary per route. \`fallback\` defaults to \`null\` (no visible fallback) when omitted.`,
            },
        },
    },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: () => <LazyRoute component={GreetingLazy} fallback={<p>Loading…</p>} />,
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        const fallback = await canvas.findByText("Loading…");
        await expect(fallback).toBeInTheDocument();

        const resolved = await canvas.findByText("Hello from a lazily-loaded component!");
        await expect(resolved).toBeInTheDocument();
    },
};
