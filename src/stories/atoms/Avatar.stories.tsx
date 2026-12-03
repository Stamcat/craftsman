import type { Meta, StoryObj } from "@storybook/react-vite";
import { FaRobot } from "react-icons/fa6";
import { Avatar, AvatarGroup } from "../../components/Avatar/Avatar";

const meta: Meta<typeof Avatar> = {
    title: "Atoms/Avatar",
    component: Avatar,
    tags: ["autodocs"],
    parameters: {
        layout: "centered",
    },
    argTypes: {
        size: {
            control: { type: "range", min: 0.1, max: 10, step: 0.1 },
        },
        shape: {
            control: "select",
            options: ["circle", "square"],
        },
        status: {
            control: "select",
            options: [undefined, "online", "away", "busy", "offline"],
        },
    },
    args: {
        alt: "Jane Doe",
        fallback: "JD",
        size: 1,
        shape: "circle",
    },
};

export default meta;
type Story = StoryObj<typeof Avatar>;

export const Basic: Story = {};

export const WithImage: Story = {
    args: {
        src: "https://avatars.githubusercontent.com/u/2694798?v=4",
        alt: "shadcn",
        fallback: "SC",
    },
};

export const BrokenImageFallsBackToInitials: Story = {
    args: {
        src: "https://invalid.example/broken.png",
        alt: "Jane Doe",
        fallback: "JD",
    },
};

export const IconFallback: Story = {
    args: {
        alt: "Server bot",
        fallback: <FaRobot />,
        shape: "square",
    },
};

export const Sizes: Story = {
    render: (args) => (
        <div style={{ display: "flex", alignItems: "flex-end", gap: 12 }}>
            <Avatar {...args} size={0.6} />
            <Avatar {...args} size={0.8} />
            <Avatar {...args} size={1} />
            <Avatar {...args} size={1.2} />
            <Avatar {...args} size={1.6} />
        </div>
    ),
};

export const WithStatus: Story = {
    args: {
        status: "online",
    },
};

export const Group: Story = {
    render: () => (
        <AvatarGroup max={3} size={1}>
            <Avatar alt="Jane Doe" fallback="JD" />
            <Avatar alt="John Smith" fallback="JS" />
            <Avatar alt="Alex Kim" fallback="AK" />
            <Avatar alt="Sam Lee" fallback="SL" />
            <Avatar alt="Pat Reed" fallback="PR" />
        </AvatarGroup>
    ),
};
