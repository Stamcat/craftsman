import type { Meta, StoryObj } from "@storybook/react-vite";
import { Progress } from "../../components/Progress/Progress";

const meta: Meta<typeof Progress> = {
    title: "Atoms/Progress",
    component: Progress,
    tags: ["autodocs"],
    parameters: {
        layout: "centered",
    },
    argTypes: {
        value: {
            control: "number",
        },
        min: {
            control: "number",
        },
        max: {
            control: "number",
        },
    },
    args: {
        value: 50,
        "aria-label": "Loading progress",
    },
    decorators: [
        (Story) => (
            <div style={{ width: 280 }}>
                <Story />
            </div>
        ),
    ],
};

export default meta;
type Story = StoryObj<typeof Progress>;

export const Determinate: Story = {};

export const WithValueLabel: Story = {
    args: {
        value: 62,
        showValueLabel: true,
    },
};

export const Indeterminate: Story = {
    args: {
        value: undefined,
        "aria-label": "Loading",
    },
};

export const CustomColorAndRange: Story = {
    args: {
        value: 3,
        min: 0,
        max: 5,
        color: "var(--green500)",
        showValueLabel: true,
    },
};
