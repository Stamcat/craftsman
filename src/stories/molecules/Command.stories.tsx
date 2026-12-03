import type { Meta, StoryObj } from "@storybook/react-vite";
import { Command } from "../../components/Command/Command";

const meta: Meta<typeof Command> = {
    title: "Molecules/Command",
    component: Command,
    tags: ["autodocs"],
    parameters: {
        layout: "padded",
    },
    args: {
        groups: [
            {
                heading: "Suggestions",
                items: [
                    { label: "New file", shortcut: "⌘N" },
                    { label: "New folder", shortcut: "⌘⇧N" },
                    { label: "Search files", shortcut: "⌘P" },
                ],
            },
            {
                heading: "Settings",
                items: [{ label: "Profile" }, { label: "Billing", disabled: true }, { label: "Sign out" }],
            },
        ],
    },
};

export default meta;
type Story = StoryObj<typeof Command>;

export const Basic: Story = {};

export const Ungrouped: Story = {
    args: {
        groups: [
            {
                items: [{ label: "Copy" }, { label: "Paste" }, { label: "Delete", disabled: true }],
            },
        ],
    },
};
