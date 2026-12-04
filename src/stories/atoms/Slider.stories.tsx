import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Slider, type SliderProps } from "../../components/Slider/Slider";

const ControlledSlider = (args: SliderProps) => {
    const [value, setValue] = useState(args.defaultValue ?? [50]);
    return <Slider {...args} value={value} onValueChange={setValue} />;
};

const meta: Meta<typeof Slider> = {
    title: "Atoms/Slider",
    component: Slider,
    tags: ["autodocs"],
    args: {
        defaultValue: [50],
        min: 0,
        max: 100,
        step: 1,
    },
    argTypes: {
        value: { control: false },
        onValueChange: { control: false },
        onValueCommit: { control: false },
    },
    render: (args) => <ControlledSlider {...args} />,
};

export default meta;

type Story = StoryObj<typeof Slider>;

export const Default: Story = {};

export const Stepped: Story = {
    args: {
        defaultValue: [20],
        step: 10,
    },
};

export const Range: Story = {
    args: {
        defaultValue: [20, 80],
        minStepsBetweenThumbs: 1,
    },
};

export const Disabled: Story = {
    args: {
        defaultValue: [50],
        disabled: true,
    },
};
