import type { Meta, StoryObj } from "@storybook/react-vite";
import { ContextMenu } from "../../components/ContextMenu/ContextMenu";

const meta: Meta<typeof ContextMenu> = {
    title: "Molecules/ContextMenu",
    component: ContextMenu,
    tags: ["autodocs"],
    parameters: {
        layout: "padded",
    },
    args: {
        items: [
            { label: "Rename" },
            { label: "Duplicate" },
            { separator: true },
            { label: "Delete", danger: true },
            { label: "Archive", disabled: true },
        ],
        children: (
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 280,
                    height: 160,
                    border: "1px dashed #ccc",
                    borderRadius: 8,
                    color: "#666",
                }}>
                Right-click here
            </div>
        ),
    },
};

export default meta;
type Story = StoryObj<typeof ContextMenu>;

export const Basic: Story = {};
