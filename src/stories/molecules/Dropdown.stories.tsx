import type { Meta, StoryObj } from "@storybook/react-vite";
import { Dropdown } from "../../components/Dropdown/Dropdown";

const meta: Meta<typeof Dropdown> = {
    title: "Molecules/Dropdown",
    component: Dropdown,
    tags: ["autodocs"],
    parameters: {
        layout: "padded",
    },
    args: {
        trigger: <span>Options ⌄</span>,
        items: [
            { label: "Rename" },
            { label: "Duplicate" },
            { separator: true },
            { heading: true, label: "Danger zone" },
            { label: "Delete", danger: true },
            { label: "Archive", disabled: true },
        ],
    },
};

export default meta;
type Story = StoryObj<typeof Dropdown>;

export const Basic: Story = {};
