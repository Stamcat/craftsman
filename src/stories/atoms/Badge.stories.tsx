import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FaTag } from "react-icons/fa6";
import { Badge } from "../../components/Badge/Badge";

const RemovableBadgeList = () => {
    const [tags, setTags] = useState(["React", "TypeScript", "SCSS"]);
    return (
        <div style={{ display: "flex", gap: 8 }}>
            {tags.map((tag) => (
                <Badge key={tag} variant="outline" onRemove={() => setTags(tags.filter((t) => t !== tag))}>
                    {tag}
                </Badge>
            ))}
        </div>
    );
};

const meta: Meta<typeof Badge> = {
    title: "Atoms/Badge",
    component: Badge,
    tags: ["autodocs"],
    argTypes: {
        variant: {
            control: "select",
            options: ["default", "info", "success", "warning", "error", "outline"],
        },
        size: {
            control: { type: "range", min: 0.1, max: 10, step: 0.1 },
        },
    },
    args: {
        children: "Badge",
        variant: "default",
    },
};

export default meta;
type Story = StoryObj<typeof Badge>;

export const Basic: Story = {};

export const Variants: Story = {
    render: (args) => (
        <div style={{ display: "flex", gap: 8 }}>
            <Badge {...args} variant="default">
                Default
            </Badge>
            <Badge {...args} variant="info">
                Info
            </Badge>
            <Badge {...args} variant="success">
                Success
            </Badge>
            <Badge {...args} variant="warning">
                Warning
            </Badge>
            <Badge {...args} variant="error">
                Error
            </Badge>
            <Badge {...args} variant="outline">
                Outline
            </Badge>
        </div>
    ),
};

export const WithIcon: Story = {
    args: {
        icon: <FaTag />,
        children: "Billing",
    },
};

export const Removable: Story = {
    render: () => <RemovableBadgeList />,
};

export const AddTrigger: Story = {
    args: {
        onAdd: () => alert("Add tag clicked"),
        children: "Add label",
    },
};
