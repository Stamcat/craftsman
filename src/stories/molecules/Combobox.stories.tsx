import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Combobox } from "../../components/Combobox/Combobox";

const frameworks = [
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
    { value: "svelte", label: "Svelte" },
    { value: "angular", label: "Angular" },
    { value: "solid", label: "Solid" },
    { value: "qwik", label: "Qwik", disabled: true },
];

const meta: Meta<typeof Combobox> = {
    title: "Molecules/Combobox",
    component: Combobox,
    tags: ["autodocs"],
    parameters: {
        layout: "padded",
    },
    decorators: [
        (Story) => (
            <div style={{ minHeight: "300px", width: 280 }}>
                <Story />
            </div>
        ),
    ],
    args: {
        id: "testCombobox",
        label: "Framework",
        options: frameworks,
    },
    argTypes: {
        value: { control: false },
        onChange: { control: false },
    },
};

export default meta;
type Story = StoryObj<typeof Combobox>;

export const Basic: Story = {};

const ControlledCombobox = () => {
    const [value, setValue] = useState<string | null>("vue");
    return <Combobox label="Framework" options={frameworks} value={value} onChange={setValue} />;
};

export const Controlled: Story = {
    render: () => <ControlledCombobox />,
};

export const Disabled: Story = {
    args: {
        disabled: true,
        value: "react",
    },
};
