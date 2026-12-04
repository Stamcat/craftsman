import type { Meta, StoryObj } from "@storybook/react-vite";
import { InputOTP } from "../../components/InputOTP/InputOTP";

const meta: Meta<typeof InputOTP> = {
    title: "Atoms/Input/InputOTP",
    component: InputOTP,
    tags: ["autodocs"],
    parameters: {
        layout: "padded",
    },
    args: {
        label: "Verification code",
        length: 6,
        required: false,
        mask: false,
    },
    argTypes: {
        label: { control: "text" },
        length: { control: "number" },
        required: { control: "boolean" },
        mask: { control: "boolean" },
        disabled: { control: "boolean" },
        error: { control: "text" },
    },
};

export default meta;
type Story = StoryObj<typeof InputOTP>;

export const Basic: Story = {};

export const Masked: Story = {
    args: {
        mask: true,
    },
};
