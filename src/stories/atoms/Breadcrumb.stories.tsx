import type { Meta, StoryObj } from "@storybook/react-vite";
import { FaHouse } from "react-icons/fa6";
import { Breadcrumb } from "../../components/Breadcrumb/Breadcrumb";

const meta: Meta<typeof Breadcrumb> = {
    title: "Atoms/Breadcrumb",
    component: Breadcrumb,
    tags: ["autodocs"],
    args: {
        items: [
            { label: "Home", href: "/" },
            { label: "Settings", href: "/settings" },
            { label: "Profile" },
        ],
    },
};

export default meta;
type Story = StoryObj<typeof Breadcrumb>;

export const Basic: Story = {};

export const WithIcons: Story = {
    args: {
        items: [
            { label: "Home", href: "/", icon: <FaHouse /> },
            { label: "Settings", href: "/settings" },
            { label: "Profile" },
        ],
    },
};

export const CustomSeparator: Story = {
    args: {
        separator: "›",
    },
};

export const Collapsed: Story = {
    args: {
        maxItems: 3,
        items: [
            { label: "Home", href: "/" },
            { label: "Category", href: "/category" },
            { label: "Subcategory", href: "/category/sub" },
            { label: "Product", href: "/category/sub/product" },
            { label: "Current Variant" },
        ],
    },
};
