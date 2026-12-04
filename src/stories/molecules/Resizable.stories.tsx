import type { Meta, StoryObj } from "@storybook/react-vite";
import { Resizable } from "../../components/Resizable/Resizable";

const meta: Meta<typeof Resizable> = {
    title: "Molecules/Resizable",
    component: Resizable,
    tags: ["autodocs"],
    args: {
        orientation: "horizontal",
        panels: [
            {
                content: <div style={{ padding: 16 }}>Sidebar</div>,
                defaultSize: 25,
                minSize: 15,
                maxSize: 40,
            },
            {
                content: <div style={{ padding: 16 }}>Main content</div>,
            },
        ],
    },
    argTypes: {
        orientation: { control: "radio", options: ["horizontal", "vertical"] },
        panels: { control: false },
        onLayoutChange: { control: false },
        className: { control: false },
    },
    decorators: [
        (Story) => (
            <div style={{ height: 240, border: "1px solid var(--cf-color-gray200, #e5e5e5)" }}>
                <Story />
            </div>
        ),
    ],
};

export default meta;

type Story = StoryObj<typeof Resizable>;

export const Horizontal: Story = {};

export const Vertical: Story = {
    args: {
        orientation: "vertical",
    },
};

export const ThreePanels: Story = {
    args: {
        panels: [
            { content: <div style={{ padding: 16 }}>Panel 1</div>, defaultSize: 25 },
            { content: <div style={{ padding: 16 }}>Panel 2</div>, defaultSize: 50 },
            { content: <div style={{ padding: 16 }}>Panel 3</div>, defaultSize: 25 },
        ],
    },
};
