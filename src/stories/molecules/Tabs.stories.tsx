import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tabs } from "../../components/Tabs/Tabs";

const meta: Meta<typeof Tabs> = {
    title: "Molecules/Tabs",
    component: Tabs,
    tags: ["autodocs"],
    args: {
        orientation: "horizontal",
        items: [
            { label: "Account", content: <div style={{ padding: 16 }}>Account settings</div> },
            { label: "Billing", content: <div style={{ padding: 16 }}>Billing details</div> },
            { label: "Danger zone", content: <div style={{ padding: 16 }}>Delete your account</div>, disabled: true },
        ],
    },
    argTypes: {
        orientation: { control: "radio", options: ["horizontal", "vertical"] },
        items: { control: false },
        value: { control: false },
        onChange: { control: false },
        className: { control: false },
    },
};

export default meta;

type Story = StoryObj<typeof Tabs>;

export const Horizontal: Story = {};

export const Vertical: Story = {
    args: {
        orientation: "vertical",
    },
};
