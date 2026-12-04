import type { Meta, StoryObj } from "@storybook/react-vite";
import { FaGear, FaHouse, FaUsers } from "react-icons/fa6";
import { Sidebar } from "../../components/Sidebar/Sidebar";

const meta: Meta<typeof Sidebar> = {
    title: "Organisms/Sidebar",
    component: Sidebar,
    tags: ["autodocs"],
    args: {
        side: "left",
        collapsible: true,
        items: [
            { icon: <FaHouse />, label: "Home", href: "#", active: true },
            { icon: <FaUsers />, label: "Team", href: "#" },
            {
                icon: <FaGear />,
                label: "Settings",
                items: [
                    { label: "Profile", href: "#" },
                    { label: "Billing", href: "#" },
                ],
            },
        ],
    },
    argTypes: {
        side: { control: "radio", options: ["left", "right"] },
        collapsible: { control: "boolean" },
        collapsed: { control: false },
        items: { control: false },
        header: { control: false },
        footer: { control: false },
        onCollapsedChange: { control: false },
        className: { control: false },
    },
    decorators: [
        (Story) => (
            <div style={{ height: 320 }}>
                <Story />
            </div>
        ),
    ],
};

export default meta;

type Story = StoryObj<typeof Sidebar>;

export const Default: Story = {};

export const Collapsed: Story = {
    args: {
        defaultCollapsed: true,
    },
};

export const RightSide: Story = {
    args: {
        side: "right",
    },
};
