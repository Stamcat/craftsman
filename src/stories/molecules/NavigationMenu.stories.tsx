import type { Meta, StoryObj } from "@storybook/react-vite";
import { FaChartLine, FaGear, FaRobot } from "react-icons/fa6";
import { NavigationMenu } from "../../components/NavigationMenu/NavigationMenu";

const meta: Meta<typeof NavigationMenu> = {
    title: "Molecules/NavigationMenu",
    component: NavigationMenu,
    tags: ["autodocs"],
    parameters: {
        layout: "padded",
    },
};

export default meta;
type Story = StoryObj<typeof NavigationMenu>;

export const Basic: Story = {
    render: () => (
        <NavigationMenu
            items={[
                { label: "Home", href: "#", active: true },
                {
                    label: "Products",
                    content: [
                        {
                            label: "Analytics",
                            href: "#",
                            icon: <FaChartLine aria-hidden="true" />,
                            description: "Track usage and trends across your workspace.",
                        },
                        {
                            label: "Automation",
                            href: "#",
                            icon: <FaRobot aria-hidden="true" />,
                            description: "Build no-code workflows that run on a schedule.",
                        },
                        {
                            label: "Settings",
                            href: "#",
                            icon: <FaGear aria-hidden="true" />,
                            description: "Manage billing, members, and integrations.",
                        },
                    ],
                },
                { label: "Pricing", href: "#" },
                {
                    label: "Resources",
                    content: (
                        <div style={{ padding: "4px", maxWidth: "260px" }}>
                            <p style={{ margin: 0, fontSize: "13px" }}>
                                Fully custom mega-menu content can go here — docs, blog links, a contact form, etc.
                            </p>
                        </div>
                    ),
                },
                { label: "Disabled", href: "#", disabled: true },
            ]}
        />
    ),
};
