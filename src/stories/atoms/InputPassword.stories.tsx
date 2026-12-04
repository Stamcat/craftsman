import type { Meta, StoryObj } from "@storybook/react-vite";
import { InputPassword } from "../../components/InputPassword/InputPassword";
import { width } from "../../styles/utilities/layout";
import { zLabelPosition } from "../../utilities/types";

const meta: Meta<typeof InputPassword> = {
    title: "Atoms/Input/InputPassword",
    component: InputPassword,
    tags: ["autodocs"],
    parameters: {
        layout: "padded",
        design: {
            type: "figma",
            url: "https://www.figma.com/design/2PzMyf40EctUIlY8UyN4Ue/Craftsman-Design-System?node-id=81-39",
        },
        docs: {
            description: {
                component:
                    "InputPassword extends Input and adds an in-field show/hide toggle. The toggle is keyboard accessible, uses a real button element, and updates aria-label plus aria-pressed when visibility changes.",
            },
        },
    },
    args: {
        id: "testPasswordInput",
        label: "Password",
        placeholder: "Enter your password",
        labelPosition: "top",
        required: false,
        type: "password",
        autoComplete: "current-password",
    },
    argTypes: {
        type: { control: false },
        label: { control: "text" },
        labelPosition: {
            control: "select",
            options: zLabelPosition.options,
        },
        required: { control: "boolean" },
        error: { control: "text" },
    },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Required: Story = {
    args: {
        required: true,
    },
};
export const FullWidth: Story = {
    args: {
        inputStyle: { width: "100%" },
    },
};

export const WithErrorMessage: Story = {
    args: {
        error: "Password must be at least 12 characters.",
    },
};

const positionsGridStyle: React.CSSProperties = {
    display: "grid",
    gap: width("gutter"),
    maxWidth: width("column", 5),
};

export const LabelPositions: Story = {
    render: (args) => (
        <div style={positionsGridStyle}>
            <InputPassword {...args} label="Top" labelPosition="top" placeholder="Top label" />
            <InputPassword {...args} label="Left" labelPosition="left" placeholder="Left label" />
            <InputPassword {...args} label="Bottom" labelPosition="bottom" placeholder="Bottom label" />
            <InputPassword {...args} label="Right" labelPosition="right" placeholder="Right label" />
            <InputPassword {...args} label="Inside" labelPosition="inside" placeholder="Inside label" />
            <InputPassword {...args} label="Hidden label" labelPosition="hidden" placeholder="Hidden label" />
        </div>
    ),
};
