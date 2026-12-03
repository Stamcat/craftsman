import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FaTag } from "react-icons/fa6";
import { Tag } from "../../components/Tag/Tag";

const RemovableTagList = () => {
    const [tags, setTags] = useState(["React", "TypeScript", "SCSS"]);
    return (
        <div style={{ display: "flex", gap: 8 }}>
            {tags.map((tag) => (
                <Tag key={tag} variant="outline" onRemove={() => setTags(tags.filter((t) => t !== tag))}>
                    {tag}
                </Tag>
            ))}
        </div>
    );
};

const meta: Meta<typeof Tag> = {
    title: "Atoms/Tag",
    component: Tag,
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
        children: "Tag",
        variant: "default",
    },
};

export default meta;
type Story = StoryObj<typeof Tag>;

export const Basic: Story = {};

export const Variants: Story = {
    render: (args) => (
        <div style={{ display: "flex", gap: 8 }}>
            <Tag {...args} variant="default">
                Default
            </Tag>
            <Tag {...args} variant="info">
                Info
            </Tag>
            <Tag {...args} variant="success">
                Success
            </Tag>
            <Tag {...args} variant="warning">
                Warning
            </Tag>
            <Tag {...args} variant="error">
                Error
            </Tag>
            <Tag {...args} variant="outline">
                Outline
            </Tag>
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
    render: () => <RemovableTagList />,
};

export const AddTrigger: Story = {
    args: {
        onAdd: () => alert("Add tag clicked"),
        children: "Add label",
    },
};
