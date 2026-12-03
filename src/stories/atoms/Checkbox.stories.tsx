import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Checkbox, type CheckboxProps } from "../../components/Checkbox/Checkbox";

const stackStyle: React.CSSProperties = {
    display: "grid",
    gap: "0.75rem",
};

const optionItems = [
    { id: "notifications-email", value: "email", label: "Email notifications" },
    { id: "notifications-sms", value: "sms", label: "SMS notifications" },
    { id: "notifications-push", value: "push", label: "Push notifications" },
];

type CheckboxGroupProps = React.ComponentProps<typeof Checkbox>;

const ThreeOptionsGroup = (args: CheckboxGroupProps) => {
    const [selected, setSelected] = useState<string[]>(["email"]);

    const toggleValue = (value: string) => {
        setSelected((current) =>
            current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
        );
    };

    return (
        <div style={stackStyle}>
            {optionItems.map((option) => (
                <Checkbox
                    {...args}
                    key={option.id}
                    id={option.id}
                    value={option.value}
                    label={option.label}
                    checked={selected.includes(option.value)}
                    onChange={() => toggleValue(option.value)}
                />
            ))}
            <small>Selected: {selected.join(", ") || "none"}</small>
        </div>
    );
};

const meta: Meta<typeof Checkbox> = {
    title: "Atoms/Input/Checkbox",
    component: Checkbox,
    tags: ["autodocs"],
    parameters: {
        design: {
            type: "figma",
            url: "https://www.figma.com/design/2PzMyf40EctUIlY8UyN4Ue/Craftsman-Design-System?node-id=70-2",
        },
    },
    args: {
        label: "Accept terms",
    },
    argTypes: {
        size: { control: "number" },
    },
};

export default meta;

type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {};

export const Checked: Story = {
    args: {
        checked: true,
    },
};

export const Sized: Story = {
    args: {
        checked: true,
        size: 1.75,
    },
};

export const CheckedDisabled: Story = {
    args: {
        checked: true,
        disabled: true,
    },
    parameters: {
        docs: {
            description: {
                story: "Demonstrates the `&:checked:disabled` compound state, styled via the `m.state(checked, disabled)` Sass mixin instead of a hand-written chained pseudo-class selector.",
            },
        },
    },
};

export const ThreeOptions: Story = {
    args: {
        name: "notification-preferences",
        labelPosition: "right",
    },
    render: (args: CheckboxProps) => <ThreeOptionsGroup {...args} />,
};

export const WithErrorMessage: Story = {
    args: {
        id: "accept-privacy-policy",
        name: "accept-privacy-policy",
        value: "accepted",
        label: "I agree to the privacy policy",
        error: "You must accept the privacy policy before continuing.",
        labelPosition: "right",
    },
};
